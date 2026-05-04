from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from datetime import date, timedelta
from sqlalchemy.orm import Session
import bcrypt 

from database import SessionLocal, VistoriaDB, NotificacaoDB, AutoInfracaoDB, UserDB

# --- MODELOS PYDANTIC ---
class UserSchema(BaseModel):
    username: str
    password: str

class NotificacaoCreate(BaseModel):
    prazo_concedido_dias: int
    observacao_fiscal: str

class NotificacaoResponse(NotificacaoCreate):
    id: int
    numero_tentativa: int
    data_emissao: date
    data_vencimento: date
    
    class Config:
        from_attributes = True

class AutoInfracaoCreate(BaseModel):
    numero_auto: str
    tipo_codigo: str
    artigo_infringido: str

class AutoInfracaoResponse(AutoInfracaoCreate):
    id: int
    data_emissao: date
    data_limite_justificativa: date
    justificativa_protocolada: bool
    
    class Config:
        from_attributes = True

class VistoriaCreate(BaseModel):
    endereco_obra: str
    fiscal_responsavel: str
    solicitante: str
    denunciado: str
    categoria: str
    motivo_vistoria: str

class VistoriaResponse(VistoriaCreate): 
    id: int
    status: str
    data_abertura: date
    data_tramitacao: Optional[date] = None
    notificacoes: List[NotificacaoResponse] = []
    auto_infracao: Optional[AutoInfracaoResponse] = None
    
    class Config:
        from_attributes = True

class EncaminhamentoSchema(BaseModel):
    setor_destino: str

# --- CONFIGURAÇÃO DA API ---
app = FastAPI(title="API de Posturas e Obras")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# --- ROTAS DE AUTENTICAÇÃO ---
@app.post("/register")
def register(user: UserSchema, db: Session = Depends(get_db)):
    db_user = db.query(UserDB).filter(UserDB.username == user.username).first()
    if db_user:
        raise HTTPException(400, "Este fiscal já está cadastrado.")
    
    hashed = bcrypt.hashpw(user.password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    db.add(UserDB(username=user.username, password_hash=hashed))
    db.commit()
    return {"mensagem": "Sucesso"}

@app.post("/login")
def login(user: UserSchema, db: Session = Depends(get_db)):
    db_user = db.query(UserDB).filter(UserDB.username == user.username).first()
    if not db_user or not bcrypt.checkpw(user.password.encode('utf-8'), db_user.password_hash.encode('utf-8')):
        raise HTTPException(401, "Usuário ou senha incorretos.")
    return {"username": db_user.username}

# --- ROTAS DE VISTORIAS ---
@app.get("/vistorias", response_model=List[VistoriaResponse])
def listar_vistorias(db: Session = Depends(get_db)):
    vistorias = db.query(VistoriaDB).all()
    hoje = date.today()
    for v in vistorias:
        if v.auto_infracao and not v.auto_infracao.justificativa_protocolada:
            if hoje > v.auto_infracao.data_limite_justificativa and "Setor" not in v.status and "Jurídica" not in v.status:
                v.status = "Aguardando Jurídico (Prazo Vencido)"
                db.commit()
    return vistorias

@app.post("/vistorias", response_model=VistoriaResponse)
def abrir_vistoria(vistoria: VistoriaCreate, db: Session = Depends(get_db)):
    nv = VistoriaDB(**vistoria.dict(), status="Em Aberto")
    db.add(nv)
    db.commit()
    db.refresh(nv)
    return nv

@app.post("/vistorias/{vistoria_id}/notificacoes", response_model=NotificacaoResponse)
def registrar_notificacao(vistoria_id: int, notif: NotificacaoCreate, db: Session = Depends(get_db)):
    v = db.query(VistoriaDB).filter(VistoriaDB.id == vistoria_id).first()
    tentativas = len(v.notificacoes)
    if tentativas >= 3:
        raise HTTPException(400, "Limite atingido.")
    
    vencimento = date.today() + timedelta(days=notif.prazo_concedido_dias)
    n = NotificacaoDB(vistoria_id=vistoria_id, numero_tentativa=tentativas+1, data_emissao=date.today(), data_vencimento=vencimento, **notif.dict())
    
    v.status = f"Notificado ({tentativas+1}/3)"
    db.add(n)
    db.commit()
    db.refresh(n)
    return n

@app.post("/vistorias/{vistoria_id}/autos", response_model=AutoInfracaoResponse)
def lavrar_auto(vistoria_id: int, auto: AutoInfracaoCreate, db: Session = Depends(get_db)):
    v = db.query(VistoriaDB).filter(VistoriaDB.id == vistoria_id).first()
    prazo = 5 if auto.tipo_codigo == "Obras (003/95)" else 7
    limite = date.today() + timedelta(days=prazo)
    
    a = AutoInfracaoDB(vistoria_id=vistoria_id, **auto.dict(), data_limite_justificativa=limite)
    v.status = f"Aguardando Defesa ({prazo} dias)"
    
    db.add(a)
    db.commit()
    db.refresh(a)
    return a

@app.put("/vistorias/{vistoria_id}/encaminhar")
def encaminhar_processo(vistoria_id: int, dados: EncaminhamentoSchema, db: Session = Depends(get_db)):
    v = db.query(VistoriaDB).filter(VistoriaDB.id == vistoria_id).first()
    if not v:
        raise HTTPException(404, "Processo não encontrado.")
    
    if "Retornar" in dados.setor_destino:
        v.status = "Em Aberto (Retornado)"
        v.data_tramitacao = None # Limpa a data, pois o processo voltou para a sua mesa
    else:
        v.status = f"No Setor: {dados.setor_destino}"
        v.data_tramitacao = date.today() # Salva a data que o processo viajou
        
    db.commit()
    return {"msg": "ok"}

@app.delete("/vistorias/{vistoria_id}")
def deletar_vistoria(vistoria_id: int, db: Session = Depends(get_db)):
    v = db.query(VistoriaDB).filter(VistoriaDB.id == vistoria_id).first()
    db.query(NotificacaoDB).filter(NotificacaoDB.vistoria_id == vistoria_id).delete()
    db.query(AutoInfracaoDB).filter(AutoInfracaoDB.vistoria_id == vistoria_id).delete()
    db.delete(v)
    db.commit()
    return {"msg": "ok"}

@app.put("/vistorias/{vistoria_id}")
def atualizar_vistoria(vistoria_id: int, v_atualizada: VistoriaCreate, db: Session = Depends(get_db)):
    v = db.query(VistoriaDB).filter(VistoriaDB.id == vistoria_id).first()
    for key, val in v_atualizada.dict().items():
        setattr(v, key, val)
    db.commit()
    db.refresh(v)
    return v
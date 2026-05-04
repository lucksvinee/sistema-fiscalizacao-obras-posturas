from sqlalchemy import create_engine, Column, Integer, String, Date, Boolean, ForeignKey
from sqlalchemy.orm import declarative_base, sessionmaker, relationship
import datetime

URL_DO_BANCO = "sqlite:///./vistorias_obras.db"
engine = create_engine(URL_DO_BANCO, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class UserDB(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    password_hash = Column(String)

class VistoriaDB(Base):
    __tablename__ = "vistorias"
    id = Column(Integer, primary_key=True, index=True)
    endereco_obra = Column(String, index=True)
    fiscal_responsavel = Column(String)
    solicitante = Column(String)
    denunciado = Column(String)
    categoria = Column(String) 
    motivo_vistoria = Column(String)
    status = Column(String, default="Em Aberto")
    data_abertura = Column(Date, default=datetime.date.today)
    data_tramitacao = Column(Date, nullable=True) # <--- NOVA COLUNA (REGISTRA A DATA DE ENVIO)
    
    notificacoes = relationship("NotificacaoDB", back_populates="vistoria")
    auto_infracao = relationship("AutoInfracaoDB", uselist=False, back_populates="vistoria")

class NotificacaoDB(Base):
    __tablename__ = "notificacoes"
    id = Column(Integer, primary_key=True, index=True)
    vistoria_id = Column(Integer, ForeignKey("vistorias.id")) 
    numero_tentativa = Column(Integer)
    data_emissao = Column(Date, default=datetime.date.today)
    prazo_concedido_dias = Column(Integer)
    data_vencimento = Column(Date)
    observacao_fiscal = Column(String)
    vistoria = relationship("VistoriaDB", back_populates="notificacoes")

class AutoInfracaoDB(Base):
    __tablename__ = "autos_infracao"
    id = Column(Integer, primary_key=True, index=True)
    vistoria_id = Column(Integer, ForeignKey("vistorias.id"))
    numero_auto = Column(String)
    tipo_codigo = Column(String)
    data_emissao = Column(Date, default=datetime.date.today)
    data_limite_justificativa = Column(Date)
    justificativa_protocolada = Column(Boolean, default=False)
    artigo_infringido = Column(String)
    vistoria = relationship("VistoriaDB", back_populates="auto_infracao")

Base.metadata.create_all(bind=engine)
# 🏛️ Sistema de Fiscalização de Obras e Posturas

[![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.136-005571?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-Vite-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![SQLite](https://img.shields.io/badge/SQLite-07405E?style=for-the-badge&logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)

Aplicação Full-Stack desenvolvida para **digitalizar e modernizar o fluxo de vistorias e fiscalizações municipais**. O sistema substitui o controle manual por uma plataforma integrada que gerencia processos de fiscalização do início ao fim — desde a abertura da vistoria até o encaminhamento ao setor jurídico — com emissão de relatórios em PDF.

---

## 📋 Sumário

- [Sobre o Projeto](#-sobre-o-projeto)
- [Funcionalidades](#-funcionalidades)
- [Tecnologias](#️-tecnologias)
- [Estrutura do Projeto](#-estrutura-do-projeto)
- [Pré-requisitos](#-pré-requisitos)
- [Como Executar](#️-como-executar)
- [Endpoints da API](#-endpoints-da-api)
- [Fluxo de um Processo](#-fluxo-de-um-processo)
- [Problemas Comuns](#-problemas-comuns)

---

## 📌 Sobre o Projeto

O sistema permite que fiscais municipais registrem e gerenciem notificações (até 3 tentativas), lavrem autos de infração e encaminhem processos para outros setores — tudo em uma única interface. Os dados são processados para geração de **métricas estatísticas** e **relatórios oficiais em PDF**.

---

## 🚀 Funcionalidades

**Backend (API RESTful):**
- Autenticação de fiscais (registro e login com senha criptografada)
- CRUD completo de vistorias (abertura, listagem, edição, exclusão)
- Registro de notificações com prazo e controle de tentativas (máx. 3)
- Lavratura de autos de infração com prazo automático por tipo de código
- Encaminhamento e tramitação de processos entre setores
- Atualização automática de status por vencimento de prazo
- Geração de relatórios em PDF para download

**Frontend (Interface Web):**
- Painel interativo de vistorias com dados em tempo real
- Consumo da API com atualização dinâmica da tabela

---

## 🛠️ Tecnologias

| Camada | Tecnologia | Função |
|---|---|---|
| Backend | Python 3.10+ | Linguagem principal |
| Backend | FastAPI | Framework da API REST |
| Backend | SQLAlchemy | ORM / modelagem do banco |
| Backend | SQLite | Banco de dados relacional |
| Backend | bcrypt | Hash seguro de senhas |
| Backend | fpdf2 | Geração de relatórios PDF |
| Backend | Pandas | Análise de dados e estatísticas |
| Frontend | React | Interface de usuário |
| Frontend | Vite | Servidor de desenvolvimento e build |

---

## 📁 Estrutura do Projeto

```
sistema-fiscalizacao-obras-posturas/
│
├── main.py               # Rotas e lógica da API (FastAPI)
├── database.py           # Modelos do banco e configuração SQLAlchemy
├── requirements.txt      # Dependências Python do backend
├── vistorias_obras.db    # Banco de dados SQLite (gerado automaticamente)
│
└── painel-vistorias/     # Frontend React + Vite
    ├── src/
    ├── public/
    ├── package.json
    └── vite.config.js
```

---

## ✅ Pré-requisitos

Antes de começar, certifique-se de ter instalado em sua máquina:

- [Python 3.10+](https://www.python.org/downloads/)
- [Node.js 18+ e npm](https://nodejs.org/)
- [Git](https://git-scm.com/)

Para verificar se estão instalados corretamente, execute:

```bash
python --version
node --version
npm --version
```

---

## ⚙️ Como Executar

> ⚠️ O sistema é composto por dois serviços independentes. Você precisará de **dois terminais** abertos ao mesmo tempo: um para o backend e outro para o frontend.

### 1. Clone o repositório

```bash
git clone https://github.com/lucksvinee/sistema-fiscalizacao-obras-posturas.git
cd sistema-fiscalizacao-obras-posturas
```

---

### 2. Backend — API Python (Terminal 1)

Execute todos os comandos abaixo na **pasta raiz** do projeto (onde ficam `main.py` e `database.py`).

**Passo 1 — Crie e ative o ambiente virtual:**

```bash
# Criar o ambiente
python -m venv venv

# Ativar no Linux/macOS
source venv/bin/activate

# Ativar no Windows (PowerShell)
venv\Scripts\Activate.ps1

# Ativar no Windows (CMD)
venv\Scripts\activate.bat
```

> O ambiente virtual estará ativo quando você ver `(venv)` no início da linha do terminal.

**Passo 2 — Instale as dependências:**

```bash
pip install -r requirements.txt
```

> ⚠️ **Nota sobre o `bcrypt`:** O `requirements.txt` não inclui o `bcrypt` por padrão, mas ele é necessário para a autenticação. Instale manualmente caso ocorra erro:
> ```bash
> pip install bcrypt
> ```

**Passo 3 — Inicie o servidor:**

```bash
uvicorn main:app --reload
```

O backend estará disponível em: **http://localhost:8000**

O banco de dados `vistorias_obras.db` será criado automaticamente na primeira execução.

---

### 3. Frontend — Painel React (Terminal 2)

Abra um **novo terminal** e navegue até a pasta do frontend:

```bash
cd painel-vistorias
```

**Passo 1 — Instale as dependências:**

```bash
npm install
```

**Passo 2 — Inicie o servidor de desenvolvimento:**

```bash
npm run dev
```

O frontend estará disponível em: **http://localhost:5173**

---

### ✅ Sistema rodando

Com ambos os serviços ativos, abra seu navegador em **http://localhost:5173** para acessar o painel.

| Serviço | URL |
|---|---|
| Frontend (Painel) | http://localhost:5173 |
| Backend (API) | http://localhost:8000 |
| Documentação Swagger | http://localhost:8000/docs |
| Documentação ReDoc | http://localhost:8000/redoc |

---

## 📡 Endpoints da API

### Autenticação

| Método | Rota | Descrição |
|---|---|---|
| `POST` | `/register` | Cadastra um novo fiscal |
| `POST` | `/login` | Autentica um fiscal existente |

**Exemplo de body para `/register` e `/login`:**
```json
{
  "username": "fiscal.joao",
  "password": "senha123"
}
```

---

### Vistorias

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/vistorias` | Lista todas as vistorias |
| `POST` | `/vistorias` | Abre uma nova vistoria |
| `PUT` | `/vistorias/{id}` | Atualiza dados de uma vistoria |
| `DELETE` | `/vistorias/{id}` | Remove uma vistoria e seus registros |
| `PUT` | `/vistorias/{id}/encaminhar` | Encaminha o processo para um setor |

**Exemplo de body para `POST /vistorias`:**
```json
{
  "endereco_obra": "Rua das Flores, 123",
  "fiscal_responsavel": "João Silva",
  "solicitante": "Prefeitura Municipal",
  "denunciado": "Empresa XYZ Ltda",
  "categoria": "Obras",
  "motivo_vistoria": "Obra sem alvará"
}
```

---

### Notificações e Autos

| Método | Rota | Descrição |
|---|---|---|
| `POST` | `/vistorias/{id}/notificacoes` | Registra uma notificação (máx. 3) |
| `POST` | `/vistorias/{id}/autos` | Lavra um auto de infração |

**Exemplo de body para notificação:**
```json
{
  "prazo_concedido_dias": 15,
  "observacao_fiscal": "Solicitada regularização do alinhamento."
}
```

**Exemplo de body para auto de infração:**
```json
{
  "numero_auto": "2024/001",
  "tipo_codigo": "Obras (003/95)",
  "artigo_infringido": "Art. 15, §2°"
}
```

> O prazo para defesa é calculado automaticamente: **5 dias** para código `Obras (003/95)` e **7 dias** para demais tipos.

---

## 🔄 Fluxo de um Processo

```
Abertura da Vistoria (status: "Em Aberto")
        │
        ▼
1ª Notificação → status: "Notificado (1/3)"
        │
        ▼ (se não regularizar)
2ª Notificação → status: "Notificado (2/3)"
        │
        ▼ (se não regularizar)
3ª Notificação → status: "Notificado (3/3)"
        │
        ▼
Auto de Infração → status: "Aguardando Defesa (N dias)"
        │
        ├── Prazo vencido sem defesa → "Aguardando Jurídico (Prazo Vencido)"
        │
        └── Encaminhamento → status: "No Setor: [nome do setor]"
                    │
                    └── Retorno → "Em Aberto (Retornado)"
```

---

## 🐛 Problemas Comuns

**`ModuleNotFoundError: No module named 'bcrypt'`**
O `bcrypt` não está no `requirements.txt`. Instale manualmente:
```bash
pip install bcrypt
```

**`Address already in use` no backend**
A porta 8000 já está ocupada. Rode em outra porta:
```bash
uvicorn main:app --reload --port 8001
```
Lembre de atualizar a URL da API no frontend caso mude a porta.

**`CORS error` no navegador**
O backend já está configurado com `allow_origins=["*"]`, portanto erros de CORS indicam que o backend não está rodando. Verifique se o servidor está ativo em `http://localhost:8000`.

**O banco de dados não foi criado**
O arquivo `vistorias_obras.db` é gerado automaticamente ao iniciar o backend pela primeira vez. Caso não apareça, verifique se o uvicorn iniciou sem erros.

**`npm install` falha**
Certifique-se de estar dentro da pasta `painel-vistorias/` e de ter o Node.js 18 ou superior instalado.

---

## 📄 Licença

Este projeto está sob a licença MIT. Consulte o arquivo [LICENSE](LICENSE) para mais detalhes.

---

<p align="center">Desenvolvido por <a href="https://github.com/lucksvinee">lucksvinee</a></p>

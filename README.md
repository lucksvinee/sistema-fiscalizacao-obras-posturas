# 🏛️ Sistema de Gestão de Vistorias Municipais

![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![SQLite](https://img.shields.io/badge/SQLite-07405E?style=for-the-badge&logo=sqlite&logoColor=white)

## 📌 Sobre o Projeto

Este projeto é uma aplicação Full-Stack desenvolvida para modernizar e digitalizar o fluxo de **vistorias e fiscalizações municipais**. 

O sistema substitui o controle manual por uma plataforma integrada onde é possível registrar os dados de estabelecimentos comerciais, verificar a conformidade de suas documentações (como o Alvará de Funcionamento emitido pela Fazenda Municipal), garantir a localização correta e a compatibilidade da atividade exercida. Além do registro (CRUD), o sistema processa esses dados para gerar métricas estatísticas e relatórios em PDF para auxiliar a tomada de decisão da gestão pública.

## 🚀 Funcionalidades

- **API RESTful (Backend):** 
  - Registro, listagem, atualização e exclusão (CRUD) de vistorias.
  - Processamento de dados e geração de indicadores estatísticos (porcentagem de regularidade).
  - Geração automática e download de relatórios oficiais em formato `.pdf`.
- **Interface Web (Frontend):** 
  - Consumo da API em tempo real.
  - Visualização tabular dos dados de fiscalização.

## 🛠️ Tecnologias Utilizadas

**Backend:**
- **Python** 
- **FastAPI** (Framework ágil e moderno para APIs com documentação Swagger automática).
- **SQLAlchemy** (ORM para modelagem e persistência no banco de dados).
- **SQLite** (Banco de dados relacional leve).
- **Pandas** (Análise de dados e cálculos estatísticos).
- **FPDF** (Desenho e geração de relatórios PDF virtuais).

**Frontend:**
- **React** (Criação de interfaces de usuário componentizadas).
- **Vite** (Build tool e servidor de desenvolvimento otimizado).

## ⚙️ Como Executar o Projeto Localmente

Para rodar este projeto na sua máquina, você precisará de dois terminais abertos: um para o servidor Python e outro para a interface React.

### 1. Rodando o Backend (API)
Abra o terminal na pasta raiz do backend:

```bash
# Crie e ative o ambiente virtual
python3 -m venv venv
source venv/bin/activate  # No Windows use: venv\Scripts\activate

# Instale as dependências
pip install -r requirements.txt

# Inicie o servidor FastAPI
uvicorn main:app --reload
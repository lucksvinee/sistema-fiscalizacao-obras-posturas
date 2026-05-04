🎒 Passo 0: O que trazer de casa (No Pendrive)
Copie as duas pastas do seu projeto que estão no seu Linux em casa para um pendrive:

A pasta api_vistorias (Pode apagar a pasta venv e o arquivo vistorias_obras.db antes de copiar, vamos recriá-los "limpos" lá).

A pasta painel-vistorias (Pode apagar a pasta node_modules antes de copiar, pois ela é muito pesada e nós vamos baixá-la de novo lá).

🛠️ Passo 1: Preparando o Computador da Prefeitura
Chegando no trabalho, passe as duas pastas do pendrive para o Disco Local (C:) ou para a sua pasta Documentos.

Agora, você precisa instalar os dois "motores" (se precisar, peça para o TI da prefeitura colocar a senha de administrador para instalar esses dois):

O Motor do Backend (Python):

Acesse python.org/downloads e baixe a versão mais recente para Windows.

🚨 MUITO IMPORTANTE: Na primeira tela da instalação, marque a caixinha "Add Python to PATH" (Adicionar Python ao PATH). Se esquecer isso, o terminal não vai reconhecer o Python.

O Motor do Frontend (Node.js):

Acesse nodejs.org e baixe a versão LTS (Recomendada para a maioria dos usuários).

A instalação é só clicar em "Next" até o final (Next, Next, Install).

⚙️ Passo 2: Ligando o Backend (API em Python)
Abra o Prompt de Comando (CMD) do Windows.

Navegue até a pasta do seu backend. Se você salvou em Documentos, digite:

DOS
cd Documentos\api_vistorias
Crie o ambiente virtual (Como você está no Windows agora, os comandos mudam um pouco do seu Linux):

DOS
python -m venv venv
Ative o ambiente virtual (No Windows é diferente!):

DOS
venv\Scripts\activate
(Vai aparecer um (venv) verdinho no começo da linha).

Instale as bibliotecas que o sistema precisa:

DOS
pip install fastapi uvicorn sqlalchemy pydantic bcrypt
Ligue o servidor abrindo para a rede da prefeitura:

DOS
uvicorn main:app --host 0.0.0.0 --port 8000
Se o Windows abrir uma janelinha do Firewall perguntando se deseja permitir o acesso, clique em Permitir.

🌐 Passo 3: Configurando a Rede (O IP)
Sem fechar a tela preta do backend, abra uma nova janela do Prompt de Comando (CMD).

Descubra o IP do seu computador na prefeitura digitando:

DOS
ipconfig
(Procure pela linha "Endereço IPv4". Será algo como 192.168.X.X ou 10.0.X.X). Anote esse número.

Vá na pasta painel-vistorias > src, clique com o botão direito no arquivo App.jsx e escolha "Abrir com > Bloco de Notas" (Viu? Não precisamos do VS Code!).

Lá na linha 3, mude o 127.0.0.1 para o IP que você acabou de anotar:

JavaScript
const API_URL = 'http://192.168.X.X:8000';
Salve o arquivo no Bloco de Notas (Ctrl + S) e feche.

🎨 Passo 4: Ligando o Frontend (Painel React)
Ainda na sua segunda janela do CMD:

Navegue até a pasta do painel:

DOS
cd Documentos\painel-vistorias
Baixe as dependências do React (Isso recria aquela pasta node_modules pesada):

DOS
npm install
Inicie o painel liberando para as meninas acessarem:

DOS
npm run dev -- --host
Novamente, se o Firewall do Windows apitar, clique em Permitir.

🎉 Pronto! O Servidor está no ar!
Agora você tem duas janelas pretas (CMD) abertas no seu computador. Minimiza as duas e deixe elas rodando o dia todo.

Uma está segurando o Banco de Dados (Python).

A outra está segurando o Site (React).

A partir de agora, é só ir no computador da Priscila (ou de qualquer colega), abrir o Google Chrome ou Firefox e digitar: http://SEU_IP_AQUI:5173. O sistema vai carregar na tela dela como mágica, rodando diretamente do seu computador!

Se precisar desligar o sistema na hora de ir embora, basta ir nas janelinhas pretas do CMD e apertar Ctrl + C nelas, ou simplesmente fechar as janelas. No dia seguinte, é só abrir os CMDs, ativar o venv e rodar os comandos de iniciar (uvicorn... e npm run dev -- --host) novamente.
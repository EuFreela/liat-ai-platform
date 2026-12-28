# Liat MCP Website

Site institucional e chat da **Liat MCP** — um experimento educacional com LangChain, RAG e Model Context Protocol (MCP).

## Visão Geral

O Liat é um experimento de conhecimento conectado que investiga como modelos de linguagem podem acessar conhecimento e ferramentas externas por meio do Model Context Protocol (MCP). O projeto consiste em:

- **Landing page** — apresentação do experimento, proposta, arquitetura e acesso ao servidor MCP
- **Chat da Liat** — interface de conversação com a Liat, conectada ao servidor MCP via proxy backend
- **Servidor backend (Express)** — proxy seguro entre o frontend e a API MCP, com rate limit e carregamento antecipado do contexto da Liat

## Tecnologias

- **Frontend:** React + Vite + Tailwind CSS
- **Backend:** Node.js + Express
- **Protocolo:** Model Context Protocol (MCP) via SDK oficial (`@modelcontextprotocol/sdk`)
- **Modelo de linguagem:** NVIDIA NIM (OpenAI-compatible)
- **Build:** Vite

## Estrutura do Projeto

```
lia-mcp-website/
├── liat-mcp-landing.html      # Modelo original de referência (landing page)
├── liat_site (1).html         # Modelo original de referência (chat)
├── DIAGNOSTICO.md             # Diagnóstico da refatoração da integração
├── site/
│   ├── public/
│   │   ├── chat.html          # Página do chat (layout baseado em liat_site (1).html)
│   │   ├── liat-mcp7kb.png    # Ícone MCP (para download)
│   │   ├── favicon.svg
│   │   └── icons.svg
│   ├── src/
│   │   ├── main.jsx
│   │   ├── App.jsx            # Componente principal (landing page + chat integration)
│   │   ├── index.css          # Estilos Tailwind + customizados
│   │   ├── config/
│   │   │   └── env.js         # Validação de variáveis de ambiente
│   │   ├── adapters/
│   │   │   ├── mcp/
│   │   │   │   └── mcp-client.js      # Cliente MCP (Streamable HTTP)
│   │   │   └── nvidia/
│   │   │       └── nvidia-client.js   # Cliente NVIDIA NIM (OpenAI-compatible)
│   │   ├── services/
│   │   │   ├── conversation.service.js   # Gerenciamento de conversas
│   │   │   ├── liat-context.service.js   # Carregamento de contexto da Liat (identidade, personalidade, instruções)
│   │   │   └── tool-orchestrator.service.js # Orquestração de chamadas de ferramentas MCP
│   │   ├── repositories/
│   │   │   └── conversation.repository.js  # Repositório de conversas em memória
│   │   ├── prompts/
│   │   │   └── liat-system.prompt.js     # Prompt do sistema da Liat
│   │   ├── routes/
│   │   │   ├── chat.routes.js    # POST /api/chat, POST /api/chat/limpar
│   │   │   └── health.routes.js  # GET /api/health
│   │   └── middleware/
│   │       ├── rate-limit.js     # Rate limit por IP
│   │       └── error-handler.js  # Tratamento de erros
│   ├── server.js              # Servidor Express (inicialização assíncrona com carregamento de contexto MCP)
│   ├── index.html             # Entry point do Vite
│   ├── tailwind.config.js     # Configuração Tailwind CSS
│   ├── postcss.config.js      # Configuração PostCSS
│   ├── vite.config.js         # Configuração Vite
│   ├── package.json
│   ├── .env.example           # Exemplo de variáveis de ambiente
│   └── .gitignore
```

## Funcionalidades

### Landing Page
- Hero com apresentação da Liat
- Seção "A proposta" (01)
- Seção "Arquitetura" (02) — 4 etapas do fluxo
- Seção "Acesso experimental" (03) — endpoint MCP, botão copiar link, instruções de autenticação, ícone MCP para download
- Botão flutuante de chat (canto inferior direito)
- Animações de reveal no scroll
- Design responsivo

### Chat da Liat (`/chat.html`)
- Interface de conversação com histórico por `conversationId`
- Botão "Voltar ao início"
- Botão "Limpar chat" (limpa histórico frontend e backend)
- Integração com servidor MCP via backend proxy

### Servidor Backend
- `POST /api/chat` — recebe mensagem, consulta a NVIDIA com ferramentas MCP, retorna resposta
- `POST /api/chat/limpar` — limpa histórico de uma conversa
- `GET /api/health` — status dos serviços (HTTP, MCP, NVIDIA, contexto da Liat)
- Rate limit por IP (configurável)
- Carregamento antecipado do contexto da Liat (identidade, personalidade, instruções) antes de aceitar requisições

## Como Rodar

### Pré-requisitos
- Node.js 18+ instalado
- Chave de API da NVIDIA (obtenha em [build.nvidia.com](https://build.nvidia.com/))

### 1. Clonar o repositório
```bash
git clone <url-do-repositorio>
cd lia-mcp-website/site
```

### 2. Configurar variáveis de ambiente
```bash
cp .env.example .env
```

Edite o arquivo `.env` com seus valores:

```env
# NVIDIA NIM
NVIDIA_API_KEY=sua_chave_aqui
NVIDIA_BASE_URL=https://integrate.api.nvidia.com/v1
NVIDIA_MODEL=nvidia/nemotron-3.5-super-vl-120b-a12b
NVIDIA_TEMPERATURE=0.7

# Servidor MCP
MCP_URL=https://liat-mcp.onrender.com/mcp

# Servidor
PORT=3000
CHAT_CORS_ORIGIN=*

# Rate limit
MAX_MENSAGENS_POR_MINUTO=10
JANELA_RATE_LIMIT_MINUTOS=1

# Limites
MAX_MESSAGE_LENGTH=1000
MAX_HISTORY_MESSAGES=50
CONVERSATION_TTL_MINUTES=60
MAX_TOOL_ITERATIONS=5
```

### 3. Instalar dependências
```bash
npm install
```

### 4. Construir o frontend
```bash
npm run build
```

### 5. Iniciar o servidor
```bash
npm run server
```

O servidor estará disponível em `http://localhost:3000`.

- Landing page: `http://localhost:3000`
- Chat: `http://localhost:3000/chat.html`
- Health check: `http://localhost:3000/api/health`

## Endpoints da API

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| `POST` | `/api/chat` | Envia mensagem para a Liat. Body: `{ message, conversationId? }` |
| `POST` | `/api/chat/limpar` | Limpa histórico de uma conversa. Body: `{ conversationId }` |
| `GET` | `/api/health` | Status dos serviços |

## Variáveis de Ambiente

| Variável | Descrição | Padrão |
|----------|-----------|--------|
| `NVIDIA_API_KEY` | Chave da API NVIDIA (obrigatória) | — |
| `NVIDIA_BASE_URL` | URL base da API NVIDIA | `https://integrate.api.nvidia.com/v1` |
| `NVIDIA_MODEL` | Modelo da NVIDIA | `nvidia/nemotron-3.5-super-vl-120b-a12b` |
| `NVIDIA_TEMPERATURE` | Temperatura do modelo (0.0 a 1.0) | `0.7` |
| `MCP_URL` | URL do servidor MCP | `https://liat-mcp.onrender.com/mcp` |
| `PORT` | Porta do servidor | `3000` |
| `CHAT_CORS_ORIGIN` | Origem permitida para CORS | `*` |
| `MAX_MENSAGENS_POR_MINUTO` | Rate limit por IP | `10` |
| `JANELA_RATE_LIMIT_MINUTOS` | Janela de tempo do rate limit (min) | `1` |
| `MAX_MESSAGE_LENGTH` | Tamanho máximo da mensagem (caracteres) | `1000` |
| `MAX_HISTORY_MESSAGES` | Máximo de mensagens no histórico | `50` |
| `CONVERSATION_TTL_MINUTES` | Tempo de expiração da conversa (min) | `60` |
| `MAX_TOOL_ITERATIONS` | Máximo de iterações de ferramentas | `5` |

## Arquitetura

```
Usuário → Frontend (React/Vite) → Express (/api/chat)
                                      ↓
                            ConversationService
                                      ↓
                            NVIDIA NIM (com tools MCP)
                                      ↓
                            MCP SDK (Streamable HTTP)
                                      ↓
                            Servidor MCP (Render)
```

O fluxo de tool calling segue o padrão:
1. NVIDIA recebe mensagem + histórico + ferramentas MCP disponíveis
2. Modelo decide se precisa usar alguma ferramenta
3. Backend executa a ferramenta via MCP SDK
4. Resultado retorna para a NVIDIA
5. Modelo interpreta e gera resposta final
6. Histórico é atualizado (usuário + assistente)

## Segurança

- Chave da NVIDIA nunca é exposta ao frontend (fica apenas no servidor)
- Rate limit por IP para evitar abuso
- Limite de tamanho de mensagem (1000 caracteres)
- CORS configurável
- Headers de segurança (`X-Content-Type-Options`, `Referrer-Policy`)
- Histórico isolado por `conversationId`
- TTL de conversas para evitar crescimento ilimitado de memória

## Licença

Este projeto é um experimento educacional. Os dados são públicos para fins de experimentação MVP.

## Comandos Úteis

```bash
# Desenvolvimento (apenas frontend Vite)
npm run dev

# Build de produção
npm run build

# Iniciar servidor (backend)
npm run server

# Preview do build
npm run preview

# Lint
npm run lint
```

---

**Liat MCP** — Conhecimento conectado. Um experimento em IA aplicada com LangChain, RAG e Model Context Protocol.
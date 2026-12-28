# Diagnóstico da Refatoração — Liat Chat

## Problemas encontrados antes da refatoração

1. **MCP usado como API de chat**: O código anterior tentava enviar `{ message: "..." }` diretamente para o endpoint MCP, que implementa Streamable HTTP com protocolo JSON-RPC 2.0. Isso causava erro 400.
2. **Sem modelo de linguagem**: Não havia integração com NVIDIA NIM. O MCP sozinho não gera respostas conversacionais.
3. **Sem histórico de conversa**: Cada mensagem era tratada isoladamente, sem continuidade.
4. **Sem tool calling**: O modelo não decidia quando usar ferramentas; o código tentava executar todas as tools cegamente.
5. **Código monolítico**: Toda a lógica estava em `server.js`, sem separação de responsabilidades.

## O que foi implementado

### Arquitetura modular (`src/`)

| Módulo | Responsabilidade |
|--------|------------------|
| `config/env.js` | Validação e carregamento de variáveis de ambiente |
| `adapters/mcp/mcp-client.js` | Cliente MCP oficial (StreamableHTTP + SDK) |
| `adapters/nvidia/nvidia-client.js` | Cliente NVIDIA NIM (OpenAI-compatible) |
| `repositories/conversation.repository.js` | Histórico em memória com TTL e isolamento por conversa |
| `services/conversation.service.js` | Orquestração de mensagens e histórico |
| `services/tool-orchestrator.service.js` | Ciclo NVIDIA → MCP → NVIDIA com tool calling |
| `prompts/liat-system.prompt.js` | Personalidade da Liat (PT-BR) |
| `routes/chat.routes.js` | POST /api/chat |
| `routes/health.routes.js` | GET /api/health com status dos serviços |
| `middleware/rate-limit.js` | Rate limit por IP |
| `middleware/error-handler.js` | Tratamento centralizado de erros |

### Fluxo de conversa

1. Usuário envia mensagem + `conversationId` (opcional)
2. Express recupera/cria conversa no repositório
3. NVIDIA recebe: system prompt + histórico + tools MCP (formato OpenAI)
4. NVIDIA decide se chama tool ou responde diretamente
5. Se chamar tool, backend executa via MCP SDK
6. Resultado volta para NVIDIA, que interpreta e responde
7. Histórico é atualizado (usuário + assistente)
8. Resposta retornada com `conversationId`

### Endpoints

- `POST /api/chat` — entrada: `{ message, conversationId? }`, saída: `{ reply, conversationId }`
- `GET /api/health` — status do HTTP, MCP, NVIDIA e tools disponíveis

### Segurança

- Rate limit por IP (configurável)
- Limite de 1000 caracteres por mensagem
- CORS configurável
- Headers de segurança (`X-Content-Type-Options`, `Referrer-Policy`)
- Chave NVIDIA nunca exposta ao frontend
- Histórico isolado por `conversationId`
- TTL de conversas (evita crescimento ilimitado)

## Dependências adicionais

- `openai` — cliente para NVIDIA NIM (API OpenAI-compatible)
- `zod` — validação de schemas (disponível para uso futuro)

## Como executar

```bash
cd site

# 1. Copie o exemplo de variáveis de ambiente
cp .env.example .env

# 2. Edite o .env com sua NVIDIA_API_KEY real
#    (obtenha em https://build.nvidia.com/)

# 3. Instale dependências (já feito)
npm install

# 4. Construa o frontend
npm run build

# 5. Inicie o servidor
npm run server
```

Acesse: `http://localhost:3000/chat.html`

## Limitações conhecidas

- O modelo `nvidia/nemotron-3.5-super-vl-120b-a12b` precisa ser verificado quanto a suporte a tool calling na NVIDIA NIM. Se não suportar, o ciclo de ferramentas não funcionará e a Liat responderá apenas com seu conhecimento interno.
- O histórico é armazenado em memória (Redis/banco recomendado para produção).
- O servidor MCP do Render pode hibernar após inatividade; a primeira mensagem pode demorar mais.

## Testes manuais sugeridos

1. Cumprimento simples: "Oi, Liat!" → resposta sem MCP
2. Pergunta comum: "Como você está?" → resposta sem MCP
3. Identidade: "Quem é você?" → resposta sem MCP
4. Consulta com MCP: depende das tools disponíveis no servidor MCP
5. Histórico: envie mensagens sequenciais com o mesmo `conversationId`

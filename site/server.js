import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import { conectarMCP, executarFerramenta, getTools, desconectarMCP } from './mcp-client.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || process.env.CHAT_SERVER_PORT || 3000;

const MAX_MENSAGENS = parseInt(process.env.MAX_MENSAGENS_POR_MINUTO) || 10;
const JANELA_MINUTOS = parseInt(process.env.JANELA_RATE_LIMIT_MINUTOS) || 1;

const rateLimitStore = new Map();

function verificarRateLimit(ip) {
  const agora = Date.now();
  const registro = rateLimitStore.get(ip);
  if (!registro || agora > registro.resetTime) {
    rateLimitStore.set(ip, { count: 1, resetTime: agora + JANELA_MINUTOS * 60 * 1000 });
    return { permitido: true, restante: MAX_MENSAGENS - 1 };
  }
  if (registro.count >= MAX_MENSAGENS) {
    return { permitido: false, restante: 0, retryAfter: Math.ceil((registro.resetTime - agora) / 1000) };
  }
  registro.count++;
  return { permitido: true, restante: MAX_MENSAGENS - registro.count };
}

app.use('/api/chat', (req, res, next) => {
  const ip = req.ip || req.connection.remoteAddress || 'desconhecido';
  const resultado = verificarRateLimit(ip);
  res.set('X-RateLimit-Limit', MAX_MENSAGENS);
  res.set('X-RateLimit-Remaining', resultado.restante);
  if (!resultado.permitido) {
    res.set('Retry-After', resultado.retryAfter || 60);
    return res.status(429).json({
      error: 'limite_excedido',
      mensagem: `Limite de ${MAX_MENSAGENS} mensagem(ns) por minuto. Tente novamente em ${resultado.retryAfter || 60}s.`,
    });
  }
  next();
});

app.use(cors({ origin: process.env.CHAT_CORS_ORIGIN || '*' }));
app.use(express.json({ limit: '10kb' }));

app.use((req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('Referrer-Policy', 'no-referrer');
  next();
});

app.use(express.static('dist'));

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    servico: 'Liat Chat',
    mcp: process.env.MCP_URL || 'https://liat-mcp.onrender.com/mcp',
    tools: getTools().map((t) => t.name),
    connected: true,
  });
});

const RESPOSTA_PROCESSANDO = 'Estou processando, pergunte daqui 20 segundos. 🤍';

// Nomes comuns de tools que podem aceitar uma mensagem de conversa
const NOMES_TOENS = [
  'chat', 'conversar', 'converse', 'message', 'send', 'talk', 'ask',
  'perguntar', 'responder', 'conversa', 'dialogo', 'dialog',
];

app.post('/api/chat', async (req, res) => {
  try {
    const { message } = req.body;
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Mensagem não fornecida' });
    }
    if (message.length > 1000) {
      return res.status(400).json({ error: 'Mensagem muito longa (máximo 1000 caracteres).' });
    }

    // Conecta ao MCP se ainda não conectado
    await conectarMCP();

    const tools = getTools();
    console.log('Tools disponíveis:', tools.map((t) => t.name));

    // Se não há tools, retorna mensagem de processando
    if (!tools || tools.length === 0) {
      return res.json({ reply: RESPOSTA_PROCESSANDO });
    }

    // Tenta chamar cada tool com a mensagem do usuário
    let ultimaErro = null;
    for (const tool of tools) {
      const nome = tool.name;
      console.log(`Tentando tool: ${nome}`);

      // Tenta diferentes nomes de argumento
      const argumentosPossiveis = [
        { message },
        { content: message },
        { text: message },
        { query: message },
        { input: message },
        { pergunta: message },
      ];

      for (const args of argumentosPossiveis) {
        try {
          const resultado = await executarFerramenta(nome, args);
          console.log(`Resultado tool ${nome}:`, JSON.stringify(resultado).slice(0, 500));

          if (resultado && resultado.content) {
            // Extrai texto do conteúdo MCP
            const texto = extrairTextoConteudo(resultado.content);
            if (texto && texto.trim()) {
              return res.json({ reply: texto.trim() });
            }
          }
        } catch (e) {
          ultimaErro = e;
          console.error(`Erro na tool ${nome} com args ${JSON.stringify(args)}:`, e.message);
        }
      }
    }

    // Se nenhuma tool retornou conteúdo útil
    return res.json({ reply: RESPOSTA_PROCESSANDO });
  } catch (error) {
    console.error('Erro interno:', error);
    return res.json({ reply: RESPOSTA_PROCESSANDO });
  }
});

function extrairTextoConteudo(content) {
  if (!content) return '';
  if (Array.isArray(content)) {
    return content
      .map((c) => (c.text || c.content || c.value || ''))
      .join('\n');
  }
  if (typeof content === 'string') return content;
  if (content.text) return content.text;
  if (content.content) return content.content;
  return String(content);
}

// Desconecta ao encerrar o processo
process.on('SIGTERM', () => {
  desconectarMCP();
  process.exit(0);
});
process.on('SIGINT', () => {
  desconectarMCP();
  process.exit(0);
});

app.listen(PORT, () => {
  console.log(`Servidor Liat rodando em http://localhost:${PORT}`);
  console.log(`MCP: ${process.env.MCP_URL || 'https://liat-mcp.onrender.com/mcp'}`);
  console.log(`Rate limit: ${MAX_MENSAGENS} mensagem(ns) por ${JANELA_MINUTOS} minuto(s) por IP`);
  console.log('--- Cliente MCP Streamable HTTP ativo ---');
});

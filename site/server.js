import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';

dotenv.config();

const app = express();
const PORT = process.env.PORT || process.env.CHAT_SERVER_PORT || 3000;

const MCP_URL = process.env.MCP_URL || 'https://liat-mcp.onrender.com/mcp';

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
  res.json({ status: 'ok', servico: 'Liat Chat', mcp: MCP_URL });
});

const RESPOSTA_PROCESSANDO = 'Estou processando, pergunte daqui 20 segundos. 🤍';

// Tenta enviar para o MCP com vários formatos e retorna o que funcionou
async function tentarMCP(message) {
  const tentativas = [
    {
      nome: 'texto puro',
      body: message,
      headers: { 'Content-Type': 'text/plain', Accept: 'application/json, text/plain, */*' },
    },
    {
      nome: 'JSON simples',
      body: JSON.stringify({ message }),
      headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' },
    },
    {
      nome: 'JSON content',
      body: JSON.stringify({ content: message }),
      headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' },
    },
    {
      nome: 'JSON-RPC 2.0',
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: Date.now(),
        method: 'message',
        params: { content: message },
      }),
      headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' },
    },
  ];

  for (const t of tentativas) {
    try {
      console.log(`Tentando formato: ${t.nome} | corpo: ${t.body}`);
      const resp = await fetch(MCP_URL, {
        method: 'POST',
        headers: t.headers,
        body: t.body,
        signal: AbortSignal.timeout(15000),
      });
      const texto = await resp.text();
      console.log(`Resultado ${t.nome}: status ${resp.status} | corpo: ${texto.slice(0, 200)}`);
      if (resp.ok) {
        return { ok: true, texto, formato: t.nome };
      }
      if (resp.status !== 400) {
        // Se não for 400, pode ser erro real do servidor
        return { ok: false, texto, formato: t.nome, status: resp.status };
      }
    } catch (e) {
      console.error(`Erro no formato ${t.nome}:`, e.message);
    }
  }
  return { ok: false, texto: '', formato: 'nenhum' };
}

app.post('/api/chat', async (req, res) => {
  try {
    const { message } = req.body;
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Mensagem não fornecida' });
    }
    if (message.length > 1000) {
      return res.status(400).json({ error: 'Mensagem muito longa (máximo 1000 caracteres).' });
    }

    const resultado = await tentarMCP(message);

    if (resultado.ok) {
      const texto = resultado.texto.trim();
      if (!texto) {
        return res.json({ reply: 'Resposta recebida da Liat.' });
      }
      // Tenta extrair se for JSON
      try {
        const data = JSON.parse(texto);
        if (data && data.error && !data.result) {
          return res.json({ reply: RESPOSTA_PROCESSANDO });
        }
        const reply =
          data?.result?.content ||
          data?.result?.reply ||
          data?.result?.message ||
          data?.result?.text ||
          data?.reply ||
          data?.message ||
          data?.content ||
          data?.text ||
          texto;
        return res.json({ reply });
      } catch (e) {
        // Não é JSON, retorna texto puro
        return res.json({ reply: texto });
      }
    }

    // Se chegou aqui, nenhum formato funcionou
    console.error('Todos os formatos falharam para o MCP');
    return res.json({ reply: RESPOSTA_PROCESSANDO });
  } catch (error) {
    console.error('Erro interno:', error);
    return res.json({ reply: RESPOSTA_PROCESSANDO });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor Liat rodando em http://localhost:${PORT}`);
  console.log(`MCP: ${MCP_URL}`);
  console.log(`Rate limit: ${MAX_MENSAGENS} mensagem(ns) por ${JANELA_MINUTOS} minuto(s) por IP`);
  console.log('--- Aguardando requisições no /api/chat ---');
});

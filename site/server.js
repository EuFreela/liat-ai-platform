import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';

dotenv.config();

const app = express();
const PORT = process.env.PORT || process.env.CHAT_SERVER_PORT || 3000;

// Endpoint do servidor MCP da Liat (Render — pode hibernar)
const MCP_URL = process.env.MCP_URL || 'https://liat-mcp.onrender.com/mcp';

// ==================== CONFIGURAÇÃO DE LIMITE ====================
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
    return {
      permitido: false,
      restante: 0,
      retryAfter: Math.ceil((registro.resetTime - agora) / 1000),
    };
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
      mensagem: `Você atingiu o limite de ${MAX_MENSAGENS} mensagem(ns) por ${JANELA_MINUTOS} minuto(s). Tente novamente em ${resultado.retryAfter || 60} segundos.`,
    });
  }

  next();
});

// ==================== MIDDLEWARES ====================
app.use(cors({ origin: process.env.CHAT_CORS_ORIGIN || '*' }));
app.use(express.json({ limit: '10kb' }));

app.use((req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('Referrer-Policy', 'no-referrer');
  next();
});

// Serve os arquivos estáticos do build do Vite (inclui o chat.html)
app.use(express.static('dist'));

// Rota de saúde
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', servico: 'Liat Chat', mcp: MCP_URL });
});

// Rota do chat: proxy para o MCP da Liat no Render
app.post('/api/chat', async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Mensagem não fornecida' });
    }

    if (message.length > 1000) {
      return res.status(400).json({ error: 'Mensagem muito longa (máximo 1000 caracteres).' });
    }

    // Chama o MCP da Liat (pode hibernar se não houver uso)
    const response = await fetch(MCP_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message,
      }),
      // Tempo maior para dar tempo do Render sair da hibernação
      signal: AbortSignal.timeout(25000),
    });

    if (!response.ok) {
      // 503, 502, 504 etc. — típico de servidor hibernando
      return res.status(503).json({
        error: 'servidor_hibernando',
        mensagem: 'O servidor da Liat está hibernando por falta de uso. Espere uns 20 segundos e tente novamente.',
      });
    }

    const data = await response.json();

    // Tenta extrair a resposta de vários formatos possíveis
    const reply =
      data?.reply ||
      data?.message ||
      data?.content ||
      data?.choices?.[0]?.message?.content ||
      'Resposta recebida da Liat.';

    res.json({ reply });
  } catch (error) {
    console.error('Erro ao chamar MCP:', error);

    // Timeout, falha de conexão, DNS, etc. — servidor provavelmente hibernando
    if (
      error.name === 'AbortError' ||
      error.code === 'ECONNREFUSED' ||
      error.code === 'ENOTFOUND' ||
      error.code === 'ETIMEDOUT'
    ) {
      return res.status(503).json({
        error: 'servidor_hibernando',
        mensagem: 'O servidor da Liat está hibernando por falta de uso. Espere uns 20 segundos e tente novamente.',
      });
    }

    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor Liat rodando em http://localhost:${PORT}`);
  console.log(`MCP: ${MCP_URL}`);
  console.log(`Rate limit: ${MAX_MENSAGENS} mensagem(ns) por ${JANELA_MINUTOS} minuto(s) por IP`);
});

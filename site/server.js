import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';

dotenv.config();

const app = express();
const PORT = process.env.PORT || process.env.CHAT_SERVER_PORT || 3000;

// ==================== CONFIGURAÇÃO DE LIMITE ====================
// Quantas mensagens por IP por janela de tempo
const MAX_MENSAGENS = parseInt(process.env.MAX_MENSAGENS_POR_MINUTO) || 10;
const JANELA_MINUTOS = parseInt(process.env.JANELA_RATE_LIMIT_MINUTOS) || 1;

// Armazena contagem por IP: { ip: { count, resetTime } }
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

// Middleware de rate limit apenas para /api/chat
app.use('/api/chat', (req, res, next) => {
  const ip = req.ip || req.connection.remoteAddress || 'desconhecido';
  const resultado = verificarRateLimit(ip);

  // Headers informativos para o cliente
  res.set('X-RateLimit-Limit', MAX_MENSAGENS);
  res.set('X-RateLimit-Remaining', resultado.restante);

  if (!resultado.permitido) {
    res.set('Retry-After', resultado.retryAfter || 60);
    return res.status(429).json({
      error: 'Limite de mensagens excedido.',
      mensagem: `Você atingiu o limite de ${MAX_MENSAGENS} mensagens por ${JANELA_MINUTOS} minuto(s). Tente novamente em ${resultado.retryAfter || 60} segundos.`,
    });
  }

  next();
});

// ==================== MIDDLEWARES ====================
app.use(cors({ origin: process.env.CHAT_CORS_ORIGIN || '*' }));
app.use(express.json({ limit: '10kb' })); // limita tamanho do corpo da requisição

// Headers de segurança básicos
app.use((req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('Referrer-Policy', 'no-referrer');
  next();
});

// Serve os arquivos estáticos do build do Vite (inclui o chat.html)
app.use(express.static('dist'));

// Rota de saúde para verificar se o servidor está vivo
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', servico: 'Liat Chat' });
});

// Rota do chat: proxy para a NVIDIA (NIM)
app.post('/api/chat', async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Mensagem não fornecida' });
    }

    // Limita tamanho da mensagem para evitar abuso
    if (message.length > 1000) {
      return res.status(400).json({ error: 'Mensagem muito longa (máximo 1000 caracteres).' });
    }

    const apiKey = process.env.NVIDIA_API_KEY;
    const baseUrl = process.env.NVIDIA_BASE_URL || 'https://integrate.api.nvidia.com/v1';
    const model = process.env.NVIDIA_MODEL || 'meta/llama-3.1-8b-instruct';
    const temperature = parseFloat(process.env.NVIDIA_TEMPERATURE) || 0.7;

    if (!apiKey || apiKey === 'SUA_CHAVE_NVIDIA_AQUI') {
      return res.status(500).json({ error: 'NVIDIA_API_KEY não configurada no servidor' });
    }

    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: 'system',
            content: 'Você é a Liat, uma assistente amigável e criativa. Responda em português do Brasil, de forma acolhedora e direta.',
          },
          { role: 'user', content: message },
        ],
        temperature,
        stream: false,
      }),
      // Timeout de 30 segundos para não travar o servidor
      signal: AbortSignal.timeout(30000),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Erro NVIDIA:', response.status, errorText);
      return res
        .status(response.status)
        .json({ error: `Erro da NVIDIA (${response.status}): ${errorText}` });
    }

    const data = await response.json();
    const reply =
      data.choices?.[0]?.message?.content ||
      'Desculpe, não consegui gerar uma resposta.';

    res.json({ reply });
  } catch (error) {
    console.error('Erro no servidor do chat:', error);

    if (error.name === 'AbortError') {
      return res.status(504).json({ error: 'A resposta da Liat demorou demais. Tente novamente.' });
    }

    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor Liat rodando em http://localhost:${PORT}`);
  console.log(`Rate limit: ${MAX_MENSAGENS} mensagem(ns) por ${JANELA_MINUTOS} minuto(s) por IP`);
});

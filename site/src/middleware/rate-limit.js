import { env } from '../config/env.js';

const rateLimitStores = new Map();

function getStore(windowMinutes) {
  const key = `rl_${windowMinutes}`;
  if (!rateLimitStores.has(key)) {
    rateLimitStores.set(key, new Map());
  }
  return rateLimitStores.get(key);
}

export function rateLimitMiddleware() {
  const store = getStore(env.JANELA_RATE_LIMIT_MINUTOS);
  const windowMs = env.JANELA_RATE_LIMIT_MINUTOS * 60 * 1000;
  const max = env.MAX_MENSAGENS_POR_MINUTO;

  return (req, res, next) => {
    const ip = req.ip || req.connection.remoteAddress || 'desconhecido';
    const now = Date.now();
    const record = store.get(ip);

    if (!record || now > record.resetTime) {
      store.set(ip, { count: 1, resetTime: now + windowMs });
      res.set('X-RateLimit-Limit', max);
      res.set('X-RateLimit-Remaining', max - 1);
      return next();
    }

    if (record.count >= max) {
      const retryAfter = Math.ceil((record.resetTime - now) / 1000);
      res.set('X-RateLimit-Limit', max);
      res.set('X-RateLimit-Remaining', 0);
      res.set('Retry-After', retryAfter || 60);
      return res.status(429).json({
        error: 'limite_excedido',
        mensagem: `Limite de ${max} mensagem(ns) por ${env.JANELA_RATE_LIMIT_MINUTOS} minuto(s). Tente novamente em ${retryAfter || 60} segundos.`,
      });
    }

    record.count++;
    res.set('X-RateLimit-Limit', max);
    res.set('X-RateLimit-Remaining', max - record.count);
    next();
  };
}

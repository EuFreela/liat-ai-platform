import { conversationService } from '../services/conversation.service.js';

export function chatRoutes() {
  const express = await import('express');
  const router = express.Router();

  router.post('/', async (req, res) => {
    try {
      const { message, conversationId } = req.body;

      if (!message || typeof message !== 'string') {
        return res.status(400).json({ error: 'Mensagem não fornecida' });
      }

      if (message.length > 1000) {
        return res.status(400).json({ error: 'Mensagem muito longa (máximo 1000 caracteres).' });
      }

      const result = await conversationService.processMessage({
        message,
        conversationId,
      });

      return res.json({
        reply: result.reply,
        conversationId: result.conversationId,
      });
    } catch (error) {
      console.error('[Chat Route]', error);
      return res.status(500).json({
        error: 'erro_interno',
        mensagem: 'Erro ao processar mensagem.',
      });
    }
  });

  return router;
}

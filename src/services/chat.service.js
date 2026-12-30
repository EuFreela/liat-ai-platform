const API_BASE = '/api';

async function parseJson(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || 'Erro na requisição');
  }
  return data;
}

export const chatService = {
  async sendMessage(message, conversationId) {
    const response = await fetch(`${API_BASE}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, conversationId }),
    });
    return parseJson(response);
  },

  async clearConversation(conversationId) {
    const response = await fetch(`${API_BASE}/chat/limpar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ conversationId }),
    });
    return parseJson(response);
  },

  async health() {
    const response = await fetch(`${API_BASE}/health`);
    return parseJson(response);
  },
};

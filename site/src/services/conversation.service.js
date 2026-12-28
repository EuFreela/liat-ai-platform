import { conversationRepository } from '../repositories/conversation.repository.js';
import { LIAT_SYSTEM_PROMPT } from '../prompts/liat-system.prompt.js';
import { McpClient } from '../adapters/mcp/mcp-client.js';
import { toolOrchestrator } from './tool-orchestrator.service.js';

export class ConversationService {
  async processMessage({ message, conversationId, attachment }) {
    // Cria ou recupera a conversa
    let convId = conversationId;

    if (!convId) {
      convId = conversationRepository.create();
    }

    let conversation = conversationRepository.get(convId);

    if (!conversation) {
      convId = conversationRepository.create();
      conversation = conversationRepository.get(convId);
    }

    // Monta o conteúdo da mensagem do usuário, incluindo o anexo .md se houver
    let userContent = message || '';
    if (attachment && attachment.content) {
      userContent += `\n\n[Arquivo anexado: ${attachment.name}]\n${attachment.content}`;
    }

    // Adiciona a mensagem do usuário ao histórico
    conversationRepository.append(convId, {
      role: 'user',
      content: userContent,
    });

    // Recupera o histórico atualizado
    conversation = conversationRepository.get(convId);

    // Conecta ao MCP e descobre ferramentas
    await McpClient.connect();
    const mcpTools = await McpClient.listTools();

    // Converte tools do MCP para formato OpenAI/NVIDIA
    const nvidiaTools = mcpTools.map((tool) => ({
      type: 'function',
      function: {
        name: tool.name,
        description: tool.description || '',
        parameters: tool.inputSchema || { type: 'object', properties: {} },
      },
    }));

    // Constrói as mensagens para a NVIDIA
    const messages = [
      { role: 'system', content: LIAT_SYSTEM_PROMPT },
      ...conversation.messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
    ];

    // Executa o ciclo NVIDIA + MCP
    const result = await toolOrchestrator.run(messages, nvidiaTools);

    // Adiciona a resposta da assistente ao histórico
    conversationRepository.append(convId, {
      role: 'assistant',
      content: result.reply,
    });

    return {
      reply: result.reply,
      conversationId: convId,
      iterations: result.iterations,
    };
  }

  getHistory(conversationId) {
    const conversation = conversationRepository.get(conversationId);
    if (!conversation) {
      return null;
    }
    return conversation.messages;
  }

  deleteConversation(conversationId) {
    return conversationRepository.delete(conversationId);
  }

  listConversations() {
    return conversationRepository.list();
  }
}

export const conversationService = new ConversationService();

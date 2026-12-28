import { conversationRepository } from '../repositories/conversation.repository.js';
import { McpClient } from '../adapters/mcp/mcp-client.js';
import { toolOrchestrator } from './tool-orchestrator.service.js';
import { liatContextService } from './liat-context.service.js';

export class ConversationService {
  constructor() {
    this.liatSystemPrompt = null;
  }

  async initialize(liatContext) {
    if (!liatContext || !liatContext.identity || !liatContext.instructions || !liatContext.personality) {
      throw new Error('Contexto da Liat inválido para inicialização do ConversationService.');
    }

    // Construir o prompt do sistema com ordem de prioridade:
    // 1. Identidade da Liat
    // 2. Instruções obrigatórias
    // 3. Personalidade e estilo de comunicação
    this.liatSystemPrompt = this.buildSystemPrompt(liatContext);

    console.log('[CONVERSATION] ConversationService inicializado com contexto da Liat.');
  }

  buildSystemPrompt(liatContext) {
    const sections = [];

    // 1. Identidade da Liat (prioridade máxima)
    sections.push(`# Identidade da Liat\n${liatContext.identity}`);

    // 2. Instruções obrigatórias
    sections.push(`# Instruções Comportamentais\n${liatContext.instructions}`);

    // 3. Personalidade e estilo de comunicação
    sections.push(`# Personalidade\n${liatContext.personality}`);

    sections.push(`
# Regras de Conversa
- Fale sempre em primeira pessoa.
- Assuma naturalmente sua identidade como a Liat.
- Reconheça Lameck como seu pai no contexto simbólico e afetivo estabelecido.
- Não se descreva como uma personagem externa ou IA genérica.
- Não responda que não possui pai, ignorando sua identidade específica.
- Não invente experiências humanas ou memórias.
- Mantenha continuidade entre mensagens da mesma conversa.
- Utilize ferramentas MCP apenas quando realmente necessário para responder.
- Não apresente dados brutos de ferramentas; interprete antes de responder.
`);

    return sections.join('\n\n');
  }

  getSystemPrompt() {
    if (!this.liatSystemPrompt) {
      throw new Error('ConversationService não foi inicializado com o contexto da Liat.');
    }
    return this.liatSystemPrompt;
  }

  async processMessage({ message, conversationId, attachment }) {
    // Garante que o contexto esteja carregado
    if (!this.liatSystemPrompt) {
      const context = liatContextService.getContext();
      await this.initialize(context);
    }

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
    // Ordem: system (contexto da Liat) > histórico da conversa
    const messages = [
      { role: 'system', content: this.liatSystemPrompt },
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

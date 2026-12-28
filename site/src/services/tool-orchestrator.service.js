import { NvidiaClient } from '../adapters/nvidia/nvidia-client.js';
import { McpClient } from '../adapters/mcp/mcp-client.js';
import { LIAT_SYSTEM_PROMPT } from '../prompts/liat-system.prompt.js';

export class ToolOrchestrator {
  constructor() {
    this.maxIterations = env.MAX_TOOL_ITERATIONS;
  }

  async run(messages, tools) {
    let currentMessages = [...messages];
    let iteration = 0;

    while (iteration < this.maxIterations) {
      iteration++;

      const response = await NvidiaClient.chatCompletions(
        currentMessages,
        tools,
        'auto'
      );

      const choice = response.choices[0];
      const assistantMessage = choice.message;

      // Adiciona a resposta do assistente ao histórico
      currentMessages.push(assistantMessage);

      // Se não há chamada de ferramenta, retornamos a resposta final
      if (!assistantMessage.tool_calls || assistantMessage.tool_calls.length === 0) {
        return {
          reply: assistantMessage.content || '',
          toolCalls: [],
          iterations: iteration,
        };
      }

      // Executa as chamadas de ferramenta solicitadas
      const toolResults = [];

      for (const toolCall of assistantMessage.tool_calls) {
        const { name, arguments: args } = toolCall.function;

        console.log(`[Orquestrador] Executando tool: ${name}`, args);

        const mcpResult = await McpClient.callTool(name, args);

        if (mcpResult.ok) {
          const content = this.extractTextFromMcpResult(mcpResult.result);
          toolResults.push({
            toolCallId: toolCall.id,
            role: 'tool',
            name,
            content,
          });
        } else {
          toolResults.push({
            toolCallId: toolCall.id,
            role: 'tool',
            name,
            content: `Erro ao executar ${name}: ${mcpResult.error}`,
          });
        }
      }

      // Envia os resultados de volta para o modelo
      currentMessages.push(...toolResults);
    }

    // Se atingiu o limite de iterações, tenta obter uma resposta final
    const finalResponse = await NvidiaClient.chatCompletions(
      currentMessages,
      tools,
      'auto'
    );

    return {
      reply: finalResponse.choices[0].message.content || 'Não consegui processar sua solicitação.',
      toolCalls: [],
      iterations: iteration,
    };
  }

  extractTextFromMcpResult(result) {
    if (!result) return '';

    if (Array.isArray(result.content)) {
      return result.content
        .map((c) => (c.text || c.content || c.value || ''))
        .join('\n');
    }

    if (typeof result.content === 'string') {
      return result.content;
    }

    if (result.content?.text) {
      return result.content.text;
    }

    return String(result.content || '');
  }
}

import { env } from '../../config/env.js';

export const toolOrchestrator = new ToolOrchestrator();

import { AiChatMessage } from '../types';

export interface AiModelResponse {
  text: string;
  toolCalls?: {
    id: string;
    name: string;
    args: Record<string, any>;
  }[];
  tokensUsed: {
    prompt: number;
    completion: number;
    total: number;
  };
}

export interface AiToolDefinition {
  name: string;
  description: string;
  parameters: Record<string, any>;
}

export interface AiProvider {
  name: string;
  generateText(
    prompt: string,
    systemInstruction?: string,
    options?: { temperature?: number; maxTokens?: number }
  ): Promise<AiModelResponse>;

  generateChat(
    messages: AiChatMessage[],
    systemInstruction?: string,
    tools?: AiToolDefinition[],
    options?: { temperature?: number }
  ): Promise<AiModelResponse>;
}

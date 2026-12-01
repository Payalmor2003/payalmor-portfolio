export type ChatRole = 'user' | 'assistant' | 'system';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  isError?: boolean;
  isStreaming?: boolean;
}

export interface ChatApiErrorPayload {
  error?: string;
  code?: 'NOT_CONFIGURED' | string;
  message?: string;
}

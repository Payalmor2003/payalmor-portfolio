import type { ChatMessage } from './types';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? 'http://localhost:8000';

export class ChatNotConfiguredError extends Error {
  constructor(message = 'Payal AI is not configured yet — the backend needs an LLM API key.') {
    super(message);
    this.name = 'ChatNotConfiguredError';
  }
}

export class ChatRequestError extends Error {
  constructor(message = 'Payal AI is unreachable right now. Please try again shortly.') {
    super(message);
    this.name = 'ChatRequestError';
  }
}

/**
 * Splits the UI's running message list into the backend's expected
 * `{ message, history }` shape: the latest user turn as `message`, and
 * everything before it (minus any empty/system entries) as `history`.
 */
function toApiPayload(messages: ChatMessage[]) {
  const usable = messages.filter((message) => message.role !== 'system' && message.content.trim());
  const last = usable[usable.length - 1];
  const history = usable.slice(0, -1).map((message) => ({ role: message.role, content: message.content }));
  return { message: last?.content ?? '', history };
}

async function detectNotConfigured(response: Response): Promise<never> {
  let payload: { error?: string; code?: string; message?: string } | null = null;
  try {
    payload = await response.clone().json();
  } catch {
    payload = null;
  }

  if (response.status === 503 || payload?.code === 'NOT_CONFIGURED') {
    throw new ChatNotConfiguredError(payload?.message ?? payload?.error);
  }

  throw new ChatRequestError(`Request failed with status ${response.status}`);
}

/**
 * Streams a chat completion via fetch + ReadableStream, parsing
 * Server-Sent-Events style `data: ...` chunks (falling back to treating the
 * whole chunk as raw text if it isn't SSE-formatted). Invokes onToken for
 * each piece of text received.
 */
export async function streamChatResponse(
  messages: ChatMessage[],
  onToken: (token: string) => void,
  signal?: AbortSignal
): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/chat/stream`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(toApiPayload(messages)),
    signal,
  });

  if (!response.ok) {
    await detectNotConfigured(response);
  }

  if (!response.body) {
    throw new ChatRequestError('Streaming is not supported by this response.');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || !trimmed.startsWith('data:')) continue;

      const data = trimmed.slice(5).trim();
      if (data === '[DONE]') return;

      try {
        // Backend event shape: {"type":"token","content":"..."} or
        // {"type":"done","configured":bool,"sources":[...]}.
        const parsed = JSON.parse(data) as {
          type?: string;
          token?: string;
          content?: string;
          delta?: string;
        };
        if (parsed.type === 'done') return;
        const token = parsed.token ?? parsed.content ?? parsed.delta ?? '';
        if (token) onToken(token);
      } catch {
        onToken(data);
      }
    }
  }
}

/** Non-streaming fallback: POSTs the conversation and returns the full reply text. */
export async function sendChatMessage(messages: ChatMessage[], signal?: AbortSignal): Promise<string> {
  const response = await fetch(`${API_BASE_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(toApiPayload(messages)),
    signal,
  });

  if (!response.ok) {
    await detectNotConfigured(response);
  }

  const data = (await response.json()) as { answer?: string; reply?: string; message?: string };
  const reply = data.answer ?? data.reply ?? data.message;

  if (!reply) {
    throw new ChatRequestError('Received an empty response from the server.');
  }

  return reply;
}

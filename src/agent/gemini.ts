// Minimal Gemini client over its OpenAI-compatible Chat Completions endpoint.
// Auth is a plain "Authorization: Bearer <GEMINI_API_KEY>" header. No SDK.

const ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions';

export type Message =
  | { role: 'system'; content: string }
  | { role: 'user'; content: string | ContentPart[] }
  | { role: 'assistant'; content: string | null; tool_calls?: ToolCall[]; [k: string]: unknown }
  | { role: 'tool'; tool_call_id: string; name?: string; content: string };

export type ContentPart = { type: 'text'; text: string } | { type: 'input_audio'; input_audio: { data: string; format: string } };

export interface ToolCall {
  id: string;
  type: 'function';
  function: { name: string; arguments: string };
  [k: string]: unknown; // e.g. extra_content.google.thought_signature, echoed back unchanged
}

export interface Tool {
  type: 'function';
  function: { name: string; description: string; parameters: Record<string, unknown> };
}

export const DEFAULT_MODELS = ['gemini-flash-latest', 'gemini-2.5-flash'];

export class GeminiError extends Error {
  constructor(message: string, readonly status?: number) {
    super(message);
  }
}

export async function chat(opts: {
  apiKey: string;
  models: string[];
  messages: Message[];
  tools: Tool[];
  toolChoice?: 'auto' | 'required' | { type: 'function'; function: { name: string } };
}): Promise<{ model: string; message: Extract<Message, { role: 'assistant' }>; usage?: Record<string, number> }> {
  let lastErr: unknown;
  for (const model of opts.models) {
    for (let attempt = 0; attempt < 2; attempt++) {
      let res: Response;
      try {
        res = await fetch(ENDPOINT, {
          method: 'POST',
          headers: { 'content-type': 'application/json', authorization: `Bearer ${opts.apiKey}` },
          body: JSON.stringify({
            model,
            messages: opts.messages,
            tools: opts.tools,
            tool_choice: opts.toolChoice ?? 'required',
            temperature: 0,
          }),
        });
      } catch (e) {
        lastErr = e;
        continue; // network blip: retry once
      }
      if (!res.ok) {
        const body = await res.text();
        if (res.status === 404 || (res.status === 400 && /not found|not supported|unknown model/i.test(body))) {
          lastErr = new GeminiError(`${model} is not available (${res.status})`, res.status);
          break; // try the next model
        }
        if ((res.status === 429 || res.status >= 500) && attempt === 0) {
          await new Promise((r) => setTimeout(r, 1500));
          continue;
        }
        if (res.status >= 500 || res.status === 429) {
          lastErr = new GeminiError(`Gemini ${model} returned ${res.status}`, res.status);
          break;
        }
        throw new GeminiError(`Gemini ${model} returned ${res.status}: ${body.slice(0, 300)}`, res.status);
      }
      const json = (await res.json()) as any;
      const message = json?.choices?.[0]?.message;
      if (!message) {
        lastErr = new GeminiError(`Gemini ${model} gave no answer`);
        continue;
      }
      return { model, message: { ...message, role: 'assistant', content: message.content ?? null }, usage: json.usage };
    }
  }
  throw lastErr instanceof Error ? lastErr : new GeminiError('No Gemini model was available');
}

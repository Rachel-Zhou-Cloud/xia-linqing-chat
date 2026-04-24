export interface ApiConfig {
  apiKey: string;
  baseUrl: string;
  model: string;
  directMode: boolean; // true = 浏览器直连API, false = 走本地代理
}

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

const DEFAULT_BASE_URL = "https://api.longcat.chat/openai";
const DEFAULT_MODEL = "LongCat-Flash-Chat";
const PROXY_URL = "http://localhost:3001/api/chat";

export function getStoredConfig(): ApiConfig {
  try {
    const stored = localStorage.getItem("xia-linqing-api-config");
    if (stored) {
      return JSON.parse(stored);
    }
  } catch {
    // ignore parse errors
  }
  return {
    apiKey: "",
    baseUrl: DEFAULT_BASE_URL,
    model: DEFAULT_MODEL,
    directMode: true,
  };
}

export function storeConfig(config: ApiConfig) {
  localStorage.setItem("xia-linqing-api-config", JSON.stringify(config));
}

async function* readSSEStream(
  response: Response
): AsyncGenerator<string, void, unknown> {
  const reader = response.body?.getReader();
  if (!reader) throw new Error("无法读取响应流");

  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || !trimmed.startsWith("data: ")) continue;
      const data = trimmed.slice(6);
      if (data === "[DONE]") return;

      try {
        const parsed = JSON.parse(data);
        const content = parsed.choices?.[0]?.delta?.content;
        if (content) yield content;
      } catch {
        // skip malformed JSON
      }
    }
  }
}

export async function* streamChat(
  messages: ChatMessage[],
  config: ApiConfig
): AsyncGenerator<string, void, unknown> {
  const baseUrl = (config.baseUrl || DEFAULT_BASE_URL).replace(/\/+$/, "");
  const model = config.model || DEFAULT_MODEL;

  let response: Response;

  if (config.directMode) {
    // 直连模式：浏览器直接调用 API
    response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        stream: true,
        temperature: 0.85,
        top_p: 0.9,
      }),
    });
  } else {
    // 代理模式：通过本地 Node 服务器转发
    response = await fetch(PROXY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages,
        apiKey: config.apiKey,
        baseUrl,
        model,
      }),
    });
  }

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `API 请求失败 (${response.status}): ${errorText.slice(0, 200)}`
    );
  }

  yield* readSSEStream(response);
}

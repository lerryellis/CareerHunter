/**
 * Provider-agnostic LLM layer for CV tailoring.
 *
 * Reads whichever free-tier API key(s) are configured in the environment
 * and tries them in order until one succeeds. If none are configured, or
 * every provider fails, callers should fall back to the rule-based logic —
 * this module never throws, it returns `null` on failure.
 *
 * Supported providers (all have a free tier, no card required):
 *   - GROQ_API_KEY        https://console.groq.com/keys
 *   - GEMINI_API_KEY      https://aistudio.google.com/apikey
 *   - OPENROUTER_API_KEY  https://openrouter.ai/keys
 *   - CEREBRAS_API_KEY    https://cloud.cerebras.ai
 */

export interface AiProviderResult {
  text: string;
  provider: string;
}

type Provider = {
  name: string;
  envVar: string;
  call: (apiKey: string, systemPrompt: string, userPrompt: string) => Promise<string>;
};

async function callOpenAiCompatible(
  baseUrl: string,
  model: string,
  apiKey: string,
  systemPrompt: string,
  userPrompt: string,
  extraHeaders?: Record<string, string>
): Promise<string> {
  const res = await fetch(baseUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
      ...extraHeaders,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.4,
    }),
    signal: AbortSignal.timeout(25000),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`HTTP ${res.status}: ${body.slice(0, 300)}`);
  }

  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;
  if (!text || typeof text !== 'string') {
    throw new Error('Empty or malformed response');
  }
  return text;
}

const PROVIDERS: Provider[] = [
  {
    name: 'groq',
    envVar: 'GROQ_API_KEY',
    call: (apiKey, sys, user) =>
      callOpenAiCompatible(
        'https://api.groq.com/openai/v1/chat/completions',
        'openai/gpt-oss-120b',
        apiKey,
        sys,
        user
      ),
  },
  {
    name: 'gemini',
    envVar: 'GEMINI_API_KEY',
    call: async (apiKey, sys, user) => {
      const res = await fetch(
        // "-latest" alias deliberately, so this doesn't go stale again as
        // Google retires dated model snapshots.
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: sys }] },
            contents: [{ role: 'user', parts: [{ text: user }] }],
            generationConfig: { temperature: 0.4 },
          }),
          signal: AbortSignal.timeout(25000),
        }
      );
      if (!res.ok) {
        const body = await res.text().catch(() => '');
        throw new Error(`HTTP ${res.status}: ${body.slice(0, 300)}`);
      }
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text || typeof text !== 'string') {
        throw new Error('Empty or malformed response');
      }
      return text;
    },
  },
  {
    name: 'openrouter',
    envVar: 'OPENROUTER_API_KEY',
    call: (apiKey, sys, user) =>
      callOpenAiCompatible(
        'https://openrouter.ai/api/v1/chat/completions',
        'minimax/minimax-m3:free',
        apiKey,
        sys,
        user,
        {
          'HTTP-Referer': 'https://careerhunter.local',
          'X-Title': 'CareerHunter',
        }
      ),
  },
  {
    name: 'cerebras',
    envVar: 'CEREBRAS_API_KEY',
    call: (apiKey, sys, user) =>
      callOpenAiCompatible(
        'https://api.cerebras.ai/v1/chat/completions',
        'gpt-oss-120b',
        apiKey,
        sys,
        user
      ),
  },
];

export function configuredProviders(): string[] {
  return PROVIDERS.filter((p) => !!process.env[p.envVar]).map((p) => p.name);
}

/**
 * Tries each configured provider in order until one responds successfully.
 * Returns null if none are configured or all fail — caller should fall
 * back to non-AI logic in that case.
 */
export async function callAi(systemPrompt: string, userPrompt: string): Promise<AiProviderResult | null> {
  for (const provider of PROVIDERS) {
    const apiKey = process.env[provider.envVar];
    if (!apiKey) continue;

    try {
      const text = await provider.call(apiKey, systemPrompt, userPrompt);
      return { text, provider: provider.name };
    } catch (err) {
      console.error(`[ai] ${provider.name} failed:`, err instanceof Error ? err.message : err);
      // try the next provider
    }
  }

  return null;
}

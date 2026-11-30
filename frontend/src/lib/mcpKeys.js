/**
 * MCP (Model Context Protocol) & AI Agent API Key Utilities
 * Enables educators to generate master keys to connect external AI agents
 */


export async function createApiKey(name = 'AI Agent') {
  const randomBytes = new Uint8Array(24);
  crypto.getRandomValues(randomBytes);
  const secretHex = Array.from(randomBytes).map(b => b.toString(16).padStart(2, '0')).join('');
  const fullKey = `ot_live_sk_${secretHex}`;
  const prefix = `ot_live_sk_${secretHex.slice(0, 6)}...${secretHex.slice(-4)}`;

  // Compute SHA-256 hash for secure storage and comparison
  const hashBuffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(fullKey));
  const hashHex = Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, '0')).join('');

  const keyRecord = {
    id: `key_${crypto.randomUUID().slice(0, 8)}`,
    name: name.trim() || 'AI Agent',
    prefix,
    hash: hashHex,
    createdAt: new Date().toISOString(),
    lastUsedAt: null,
  };

  return { fullKey, keyRecord };
}

export function generateMcpConfigSnippet(apiUrl, apiKey) {
  const host = apiUrl || (typeof window !== 'undefined' ? window.location.origin : 'https://open-tutor.pages.dev');
  return JSON.stringify(
    {
      mcpServers: {
        opentutor: {
          url: `${host}/api/mcp`,
          headers: {
            Authorization: `Bearer ${apiKey || 'YOUR_API_KEY_HERE'}`
          }
        }
      }
    },
    null,
    2
  );
}

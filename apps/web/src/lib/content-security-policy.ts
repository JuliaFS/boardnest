/** Shared by Vercel configuration and the Docker/Vite build. */
export function createContentSecurityPolicy(
  environment: Record<string, string | undefined>,
): string {
  const connections = [
    connectionOrigin(environment.VITE_API_URL, ['https:', 'http:']),
    connectionOrigin(environment.VITE_GRAPHQL_URL, ['https:', 'http:']),
    connectionOrigin(environment.VITE_WS_URL, ['wss:', 'ws:']),
  ];

  return [
    "default-src 'self'",
    "script-src 'self' https://challenges.cloudflare.com",
    "script-src-attr 'none'",
    // React and the drag-and-drop library set inline styles at runtime.
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' https: data:",
    "font-src 'self'",
    `connect-src 'self' ${[...new Set(connections)].join(' ')} https://challenges.cloudflare.com`,
    'frame-src https://challenges.cloudflare.com',
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; ');
}

function connectionOrigin(
  value: string | undefined,
  protocols: string[],
): string {
  if (!value)
    throw new Error('CSP requires all VITE API, GraphQL and WebSocket URLs.');
  const url = new URL(value);
  const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (
    !protocols.includes(url.protocol) ||
    !/^[a-zA-Z0-9.:[\]-]+$/.test(url.hostname) ||
    (!loopback && ['http:', 'ws:'].includes(url.protocol)) ||
    url.username ||
    url.password
  ) {
    throw new Error(
      'CSP requires HTTPS/WSS URLs (HTTP/WS is allowed only on loopback).',
    );
  }
  return url.origin;
}

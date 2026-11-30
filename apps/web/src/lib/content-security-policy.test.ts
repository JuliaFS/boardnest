import { describe, expect, it } from 'vitest';

import { createContentSecurityPolicy } from './content-security-policy';

const environment = {
  VITE_API_URL: 'https://api.example.com',
  VITE_GRAPHQL_URL: 'https://api.example.com/graphql',
  VITE_WS_URL: 'wss://api.example.com/graphql',
};

describe('production Content Security Policy', () => {
  it('restricts scripts, framing and connections while allowing Turnstile', () => {
    const policy = createContentSecurityPolicy(environment);
    expect(policy).toContain(
      "script-src 'self' https://challenges.cloudflare.com;",
    );
    expect(policy).toContain("script-src-attr 'none'");
    expect(policy).toContain(
      "connect-src 'self' https://api.example.com wss://api.example.com https://challenges.cloudflare.com;",
    );
    expect(policy).toContain('frame-src https://challenges.cloudflare.com;');
    expect(policy).toContain("object-src 'none'");
    expect(policy).toContain("base-uri 'none'");
    expect(policy).toContain("frame-ancestors 'none'");
    expect(policy).not.toContain('unsafe-eval');
    expect(
      policy.split(';').find((part) => part.trim().startsWith('script-src ')),
    ).not.toContain('unsafe-inline');
  });

  it('allows loopback Docker builds without broadening allowed origins', () => {
    expect(
      createContentSecurityPolicy({
        VITE_API_URL: 'http://localhost:4000',
        VITE_GRAPHQL_URL: 'http://localhost:4000/graphql',
        VITE_WS_URL: 'ws://127.0.0.1:4000/graphql',
      }),
    ).toContain(
      "connect-src 'self' http://localhost:4000 ws://127.0.0.1:4000 ",
    );
  });

  it.each([
    undefined,
    'javascript:alert(1)',
    'https://user:password@api.example.com',
    'http://api.example.com',
    'https://api.example.com;script-src=evil',
    'https://$untrusted.example.com',
    'https://api.example.com;script-src *',
  ])('rejects missing, unsafe or injectable API URL: %s', (value) => {
    expect(() =>
      createContentSecurityPolicy({ ...environment, VITE_API_URL: value }),
    ).toThrow();
  });

  it('rejects an HTTP URL in place of a WebSocket URL', () => {
    expect(() =>
      createContentSecurityPolicy({
        ...environment,
        VITE_WS_URL: environment.VITE_API_URL,
      }),
    ).toThrow();
  });
});

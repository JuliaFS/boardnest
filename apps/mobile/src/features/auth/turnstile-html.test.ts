import { describe, expect, it } from 'vitest';

import { createTurnstileHtml } from './turnstile-html';

describe('Turnstile HTML', () => {
  it('keeps a normal site key in a quoted HTML attribute', () => {
    expect(createTurnstileHtml('1x00000000000000000000AA')).toContain(
      'data-sitekey="1x00000000000000000000AA"',
    );
    expect(createTurnstileHtml(null)).toContain('data-sitekey=""');
  });

  it('encodes HTML attribute delimiters and tags instead of injecting markup', () => {
    const html = createTurnstileHtml('"><img src=x onerror=alert(1)>&\'');
    expect(html).toContain(
      'data-sitekey="&quot;&gt;&lt;img src=x onerror=alert(1)&gt;&amp;&#39;"',
    );
    expect(html).not.toContain('<img');
    expect(html.match(/<script\b/g)).toHaveLength(2);
  });
});

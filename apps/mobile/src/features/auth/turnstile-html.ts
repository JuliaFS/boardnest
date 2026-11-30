export function createTurnstileHtml(siteKey: string | null): string {
  const escapedKey = escapeHtmlAttribute(siteKey ?? '');
  return `<!doctype html>
<html><head><meta name="viewport" content="width=device-width, initial-scale=1" />
<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>
<style>html,body{margin:0;background:#11182b;color:#f8faff}body{display:flex;align-items:center;justify-content:center;min-height:76px}</style>
</head><body><div class="cf-turnstile" data-sitekey="${escapedKey}"
data-theme="dark" data-callback="success" data-expired-callback="expired" data-error-callback="failed"></div>
<script>
function send(value){window.ReactNativeWebView.postMessage(JSON.stringify(value))}
function success(token){send({type:'success',token:token})}
function expired(){send({type:'expired'})}
function failed(){send({type:'error'})}
</script></body></html>`;
}

function escapeHtmlAttribute(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };
    return entities[character] ?? character;
  });
}

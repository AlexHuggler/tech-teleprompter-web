// Keep each guide’s existing App Store campaign unless the visit came from a known AI source.
const aiHosts = new Set([
  'chatgpt.com', 'www.chatgpt.com', 'chat.openai.com', 'claude.ai', 'www.claude.ai',
  'copilot.microsoft.com', 'gemini.google.com', 'perplexity.ai', 'www.perplexity.ai',
  'grok.com', 'www.grok.com', 'chat.mistral.ai', 'chat.deepseek.com'
]);
const aiTags = new Set(['chatgpt', 'perplexity', 'claude', 'gemini', 'copilot', 'grok']);
const taggedSource = (new URL(location.href).searchParams.get('utm_source') || '').trim().toLowerCase();
const referringHost = document.referrer ? new URL(document.referrer).hostname : '';

// Share only the campaign name with Apple. No cookies, local storage or analytics requests.
if (aiHosts.has(referringHost) || aiHosts.has(taggedSource) || aiTags.has(taggedSource)) {
  for (const link of document.querySelectorAll('[data-store-link]')) {
    const destination = new URL(link.href);
    destination.searchParams.set('ct', 'creator-ai');
    link.href = destination.href;
  }
}

// TikTok's iPhone browser can stop at Apple's HTTPS-to-App-Store redirect.
// Keep a real link for the tap and the original HTTPS campaign URL for Safari.
const agent = navigator.userAgent;
const inTikTok = /TikTok|musical_ly|\bTrill\b/i.test(agent) ||
  (/BytedanceWebview/i.test(agent) && /(^|\.)tiktok(linksafety)?\.(com|us)$/.test(referringHost));
if (/iPhone/i.test(agent) && inTikTok) {
  let pending;
  const cancelHelp = () => clearTimeout(pending);
  document.addEventListener('visibilitychange', cancelHelp);
  window.addEventListener('pagehide', cancelHelp);

  for (const link of document.querySelectorAll('[data-store-link]')) {
    const webURL = link.href;
    link.href = webURL.replace(/^https:/, 'itms-apps:');
    link.addEventListener('click', () => {
      cancelHelp();
      pending = setTimeout(() => {
        if (!document.hidden) showStoreHelp(webURL, link);
      }, 900);
    });
  }
}

function showStoreHelp(webURL, link) {
  const dialog = document.createElement('dialog');
  dialog.className = 'store-help';
  dialog.setAttribute('aria-labelledby', 'store-help-title');
  dialog.innerHTML = `
    <img src="/icon.webp" width="48" height="48" alt="">
    <h2 id="store-help-title">App Store didn’t open?</h2>
    <p>Tap <strong>×</strong> at the top left to return to <strong>@techteleprompter</strong>. Then tap <strong>↓ App</strong> below our bio.</p>
    <p>Or paste the App Store link into Safari.</p>
    <button type="button" aria-live="polite">Copy App Store link</button>
    <input type="text" aria-label="App Store link" readonly hidden>
    <form method="dialog"><button>Close</button></form>`;
  const copy = dialog.querySelector('button');
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(webURL);
      copy.textContent = 'Link copied';
    } catch {
      const field = dialog.querySelector('input');
      field.value = webURL;
      field.hidden = false;
      copy.hidden = true;
      field.focus();
      field.select();
    }
  });
  dialog.addEventListener('close', () => {
    dialog.remove();
    link.focus({ preventScroll: true });
  });
  document.body.append(dialog);
  dialog.showModal();
}

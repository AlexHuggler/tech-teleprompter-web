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
// Ask for a separate window, keeping the Apple link usable for long-press and copy.
const agent = navigator.userAgent;
const inTikTok = /TikTok|musical_ly|\bTrill\b/i.test(agent) ||
  (/BytedanceWebview/i.test(agent) && /(^|\.)tiktok(linksafety)?\.(com|us)$/.test(referringHost));
// Keep plain Safari and unrelated apps on the standard Apple HTTPS link.
// Some in-app browsers identify only the referring site, others only the app.
const inYouTubeOrThreads = /\b(?:YouTube|Threads|Barcelona)\b/i.test(agent) ||
  (!/Version\/\S+.*Safari\//.test(agent) && /(^|\.)(youtube\.com|threads\.(com|net))$/i.test(referringHost));
if (/iPhone/i.test(agent) && (inTikTok || inYouTubeOrThreads)) {
  let pending;
  const cancelHelp = () => clearTimeout(pending);
  document.addEventListener('visibilitychange', cancelHelp);
  window.addEventListener('pagehide', cancelHelp);

  for (const link of document.querySelectorAll('[data-store-link]')) {
    if (inTikTok) {
      link.target = '_blank';
      link.rel = 'noopener external';
    }
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      cancelHelp();
      pending = setTimeout(() => {
        if (!document.hidden) showStoreHelp(link);
      }, inTikTok ? 900 : 1200);
      // Ask iOS to open the listing during the tap, before any HTTP redirect.
      // Preserve the HTTPS link for long-press, sharing, and the alternate button.
      if (!inTikTok && link.href.startsWith('https://apps.apple.com/app/apple-store/id6832159361?')) {
        event.preventDefault();
        location.assign(link.href.replace('https:', 'itms-apps:'));
      }
    });
  }
}

function showStoreHelp(link) {
  const dialog = document.createElement('dialog');
  dialog.className = 'store-help';
  dialog.setAttribute('aria-labelledby', 'store-help-title');
  const guidance = inTikTok
    ? '<p>Tap <strong>×</strong> at the top left to return to <strong>@techteleprompter</strong>. Then tap <strong>↓ App</strong> below our bio.</p>'
    : '<p><a target="_blank" rel="noopener external">Try Apple’s web link ↗</a></p>';
  dialog.innerHTML = `
    <img src="/icon.webp" width="48" height="48" alt="">
    <h2 id="store-help-title">Open the App Store</h2>
    ${guidance}
    <p>Or copy this link and paste it into Safari.</p>
    <button type="button" aria-live="polite">Copy App Store link</button>
    <input type="text" aria-label="App Store link" readonly hidden>
    <form method="dialog"><button>Close</button></form>`;
  if (!inTikTok) dialog.querySelector('a').href = link.href;
  const copy = dialog.querySelector('button');
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(link.href);
      copy.textContent = 'Link copied';
    } catch {
      const field = dialog.querySelector('input');
      field.value = link.href;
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

// Use a single Apple campaign for recognizable AI referrals so low-volume sources can be counted together.
const aiHosts = new Set([
  'chatgpt.com', 'chat.openai.com', 'claude.ai', 'copilot.microsoft.com',
  'gemini.google.com', 'perplexity.ai', 'www.perplexity.ai'
]);
const taggedSource = new URL(window.location.href).searchParams.get('utm_source') || '';
const referringHost = document.referrer ? new URL(document.referrer).hostname : '';

if (aiHosts.has(referringHost) || aiHosts.has(taggedSource.toLowerCase())) {
  for (const link of document.querySelectorAll('[data-store-link]')) {
    const destination = new URL(link.href);
    destination.searchParams.set('ct', 'creator-ai');
    link.href = destination.href;
  }
}

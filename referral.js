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

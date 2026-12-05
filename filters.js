// Feed Flair for Reddit: flair filters, shared by content.js and the popup.
// Stored as { rffFilters: { "<subreddit, lowercase>": ["Flair text", ...] }, rffEdit: true|false }.
// Flairs are matched case-insensitively; the text is kept as first seen, for the popup.
const rffFilters = {
  KEY: 'rffFilters',
  EDIT_KEY: 'rffEdit',

  // "r/Brasil", "/r/brasil/" or "Brasil" -> "brasil"
  sub: (s) => s.trim().replace(/^\/?r\//i, '').replace(/\/+$/, '').toLowerCase(),

  has(filters, sub, flair) {
    const f = flair.trim().toLowerCase();
    return (filters[sub] || []).some((x) => x.toLowerCase() === f);
  },

  async load() {
    const s = await chrome.storage.local.get([this.KEY, this.EDIT_KEY]);
    return { filters: s[this.KEY] || {}, editing: !!s[this.EDIT_KEY] };
  },

  // Adds (on = true) or removes one flair of one subreddit.
  async set(sub, flair, on) {
    sub = this.sub(sub);
    flair = flair.trim();
    if (!sub || !flair) return;
    const { filters } = await this.load();
    const rest = (filters[sub] || []).filter((x) => x.toLowerCase() !== flair.toLowerCase());
    if (on) rest.push(flair);
    if (rest.length) filters[sub] = rest;
    else delete filters[sub];
    await chrome.storage.local.set({ [this.KEY]: filters });
  },
};

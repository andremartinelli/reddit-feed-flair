// Feed Flair for Reddit: popup with the edit-mode switch and the list of hidden flairs.
(() => {
  'use strict';

  const msg = (name, subs) => chrome.i18n.getMessage(name, subs);
  const $ = (id) => document.getElementById(id);

  for (const el of document.querySelectorAll('[data-i18n]')) el.textContent = msg(el.dataset.i18n);
  for (const el of document.querySelectorAll('[data-i18n-placeholder]')) {
    el.placeholder = msg(el.dataset.i18nPlaceholder);
  }

  async function draw() {
    const { filters, editing } = await rffFilters.load();
    $('edit').checked = editing;
    const list = $('list');
    list.replaceChildren();
    const subs = Object.keys(filters).sort();
    $('empty').hidden = subs.length > 0;
    for (const sub of subs) {
      const li = document.createElement('li');
      const name = document.createElement('strong');
      name.textContent = `r/${sub}`;
      const flairs = document.createElement('div');
      flairs.className = 'flairs';
      for (const flair of filters[sub]) {
        const chip = document.createElement('span');
        chip.className = 'chip';
        chip.textContent = flair;
        const x = document.createElement('button');
        x.type = 'button';
        x.textContent = '✕';
        x.title = x.ariaLabel = msg('remove', [flair, `r/${sub}`]);
        x.addEventListener('click', () => rffFilters.set(sub, flair, false));
        chip.append(x);
        flairs.append(chip);
      }
      li.append(name, flairs);
      list.append(li);
    }
  }

  $('edit').addEventListener('change', (e) =>
    chrome.storage.local.set({ [rffFilters.EDIT_KEY]: e.target.checked }),
  );

  $('add').addEventListener('submit', async (e) => {
    e.preventDefault();
    await rffFilters.set($('sub').value, $('flair').value, true);
    $('flair').value = '';
    $('flair').focus();
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && (rffFilters.KEY in changes || rffFilters.EDIT_KEY in changes)) draw();
  });

  draw();
})();

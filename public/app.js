let bookmarks = [];

const dropdownToggle = document.getElementById('dropdownToggle');
const dropdownMenu = document.getElementById('dropdownMenu');
const urlInput = document.getElementById('urlInput');
const titleInput = document.getElementById('titleInput');
const saveBtn = document.getElementById('saveBtn');
const autocompleteList = document.getElementById('autocompleteList');

// --- Dropdown ---

dropdownToggle.addEventListener('click', (e) => {
  e.stopPropagation();
  const isOpen = dropdownMenu.classList.toggle('open');
  dropdownToggle.setAttribute('aria-expanded', isOpen);
});

document.addEventListener('click', () => {
  dropdownMenu.classList.remove('open');
  dropdownToggle.setAttribute('aria-expanded', false);
});

dropdownMenu.addEventListener('click', (e) => e.stopPropagation());

function renderDropdown() {
  if (bookmarks.length === 0) {
    dropdownMenu.innerHTML = '<li class="empty-state">No bookmarks yet</li>';
    return;
  }
  dropdownMenu.innerHTML = bookmarks
    .map(
      (b) => `
      <li>
        <a href="${escapeAttr(b.url)}" target="_blank" rel="noopener noreferrer">
          <img src="${escapeAttr(b.favicon)}" alt="" />
          ${escapeHtml(b.title)}
        </a>
      </li>`
    )
    .join('');
}

// --- Autocomplete ---

urlInput.addEventListener('input', () => {
  const query = urlInput.value.trim().toLowerCase();
  if (!query) {
    closeAutocomplete();
    return;
  }
  const matches = bookmarks.filter(
    (b) =>
      b.url.toLowerCase().includes(query) ||
      b.title.toLowerCase().includes(query)
  );
  renderAutocomplete(matches);
});

urlInput.addEventListener('keydown', (e) => {
  const items = autocompleteList.querySelectorAll('li');
  const active = autocompleteList.querySelector('li.active');
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    if (!active) {
      items[0]?.classList.add('active');
    } else {
      const next = active.nextElementSibling;
      active.classList.remove('active');
      (next || items[0]).classList.add('active');
    }
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    if (active) {
      const prev = active.previousElementSibling;
      active.classList.remove('active');
      (prev || items[items.length - 1]).classList.add('active');
    }
  } else if (e.key === 'Enter') {
    if (active) {
      e.preventDefault();
      active.click();
    }
  } else if (e.key === 'Escape') {
    closeAutocomplete();
  }
});

document.addEventListener('click', closeAutocomplete);
autocompleteList.addEventListener('click', (e) => e.stopPropagation());

function renderAutocomplete(matches) {
  if (matches.length === 0) {
    closeAutocomplete();
    return;
  }
  autocompleteList.innerHTML = matches
    .map(
      (b) => `
      <li data-url="${escapeAttr(b.url)}" data-title="${escapeAttr(b.title)}">
        <img src="${escapeAttr(b.favicon)}" alt="" />
        ${escapeHtml(b.title)}
      </li>`
    )
    .join('');
  autocompleteList.classList.add('open');

  autocompleteList.querySelectorAll('li').forEach((li) => {
    li.addEventListener('click', () => {
      urlInput.value = li.dataset.url;
      titleInput.value = li.dataset.title;
      closeAutocomplete();
    });
  });
}

function closeAutocomplete() {
  autocompleteList.classList.remove('open');
  autocompleteList.innerHTML = '';
}

// --- Save ---

saveBtn.addEventListener('click', async () => {
  const url = urlInput.value.trim();
  const title = titleInput.value.trim();
  if (!url || !title) return;

  saveBtn.disabled = true;
  try {
    const res = await fetch('/api/bookmarks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url, title }),
    });
    const { data, error } = await res.json();
    if (error) {
      alert(error);
      return;
    }
    bookmarks.push(data);
    renderDropdown();
    urlInput.value = '';
    titleInput.value = '';
  } catch {
    alert('Could not save bookmark. Is the server running?');
  } finally {
    saveBtn.disabled = false;
  }
});

// --- Init ---

async function loadBookmarks() {
  try {
    const res = await fetch('/api/bookmarks');
    const { data, error } = await res.json();
    if (error) throw new Error(error);
    bookmarks = data;
    renderDropdown();
  } catch {
    dropdownMenu.innerHTML = '<li class="empty-state">Failed to load bookmarks</li>';
  }
}

// --- Helpers ---

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeAttr(str) {
  return str.replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

loadBookmarks();

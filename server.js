import express from 'express';
import { readFile, writeFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, 'data');
const DATA_FILE = join(DATA_DIR, 'bookmarks.json');

const SEED_BOOKMARKS = [
  {
    id: uuidv4(),
    url: 'https://github.com',
    title: 'GitHub',
    favicon: 'https://www.google.com/s2/favicons?domain=github.com',
    createdAt: new Date().toISOString(),
  },
  {
    id: uuidv4(),
    url: 'https://developer.mozilla.org',
    title: 'MDN Web Docs',
    favicon: 'https://www.google.com/s2/favicons?domain=developer.mozilla.org',
    createdAt: new Date().toISOString(),
  },
];

async function ensureDataFile() {
  if (!existsSync(DATA_DIR)) {
    await mkdir(DATA_DIR, { recursive: true });
  }
  if (!existsSync(DATA_FILE)) {
    await writeFile(DATA_FILE, JSON.stringify(SEED_BOOKMARKS, null, 2));
  }
}

async function readBookmarks() {
  const raw = await readFile(DATA_FILE, 'utf-8');
  return JSON.parse(raw);
}

async function writeBookmarks(bookmarks) {
  await writeFile(DATA_FILE, JSON.stringify(bookmarks, null, 2));
}

const app = express();
app.use(express.json());
app.use(express.static(join(__dirname, 'public')));

app.get('/api/bookmarks', async (req, res) => {
  try {
    const bookmarks = await readBookmarks();
    res.json({ data: bookmarks, error: null });
  } catch {
    res.status(500).json({ data: null, error: 'Failed to read bookmarks' });
  }
});

app.post('/api/bookmarks', async (req, res) => {
  try {
    const { url, title } = req.body;
    if (!url || !title) {
      return res.status(400).json({ data: null, error: 'url and title are required' });
    }

    let domain;
    try {
      domain = new URL(url).hostname;
    } catch {
      return res.status(400).json({ data: null, error: 'Invalid URL' });
    }

    const bookmark = {
      id: uuidv4(),
      url,
      title,
      favicon: `https://www.google.com/s2/favicons?domain=${domain}`,
      createdAt: new Date().toISOString(),
    };

    const bookmarks = await readBookmarks();
    bookmarks.push(bookmark);
    await writeBookmarks(bookmarks);

    res.status(201).json({ data: bookmark, error: null });
  } catch {
    res.status(500).json({ data: null, error: 'Failed to save bookmark' });
  }
});

app.delete('/api/bookmarks/:id', async (req, res) => {
  try {
    const bookmarks = await readBookmarks();
    const filtered = bookmarks.filter((b) => b.id !== req.params.id);
    if (filtered.length === bookmarks.length) {
      return res.status(404).json({ data: null, error: 'Bookmark not found' });
    }
    await writeBookmarks(filtered);
    res.json({ data: { id: req.params.id }, error: null });
  } catch {
    res.status(500).json({ data: null, error: 'Failed to delete bookmark' });
  }
});

await ensureDataFile();
app.listen(3000, () => console.log('Bookmarks app running at http://localhost:3000'));

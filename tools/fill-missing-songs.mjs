import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const songsDir = path.join(root, 'assets', 'songs');
const dataFile = path.join(root, 'data', 'songs.js');
const mediaExtensions = new Set(['.mp3', '.m4a', '.mp4']);
let youtubeApiKey;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function jsString(value) {
  return JSON.stringify(value).replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}

function stripDecorations(value) {
  let text = value
    .replace(/[_]+/g, ' ')
    .replace(/[•]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  text = text.replace(/\s*#\S+/g, '');
  text = text.replace(/\bprod\.?\s*(by)?\s*@?[\p{L}\p{N}_&.\-\s]+$/iu, '');
  text = text.replace(/\bbeat\s+by\s+[\p{L}\p{N}_&.\-\s]+$/iu, '');

  text = text.replace(/\s*[\[(]([^\])]+)[\])]/g, (match, inner) => {
    const keepFeature = /\b(feat|ft)\.?\b/i.test(inner);
    const isDescriptor = /\b(official|officiel|clip|audio|lyrics?|paroles?|visuali[sz]er|video|music|prod|explicit|explicite|clean|slowed|reverb|album|instrumental|karaoke|exclusive|exclu)\b/i.test(inner);
    if (keepFeature) return ` ${inner.trim()}`;
    return isDescriptor ? '' : match;
  });

  text = text
    .replace(/\b(official|officiel|clip|audio|lyrics?|paroles?|visuali[sz]er|video|music)\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([,.)\]])/g, '$1')
    .replace(/([([\\])\s+/g, '$1')
    .replace(/[.\s-]+$/g, '')
    .trim();

  return text || value.trim();
}

function splitArtistTitle(filename) {
  const base = filename.replace(/\.[^.]+$/, '').trim();
  const match = base.match(/^(.*?)\s*-\s+(.+)$/u) || base.match(/^(.*?)\s+-\s*(.+)$/u);

  if (!match) {
    return {
      artist: 'Unknown',
      title: stripDecorations(base)
    };
  }

  return {
    artist: stripDecorations(match[1]),
    title: stripDecorations(match[2])
  };
}

function getExistingSources(text) {
  return new Set([...text.matchAll(/src:\s*"([^"]+)"/g)].map((match) => path.basename(match[1])));
}

function getLastId(text) {
  const ids = [...text.matchAll(/\bid:\s*(\d+)/g)].map((match) => Number(match[1]));
  return ids.length ? Math.max(...ids) : 0;
}

function playlistObject(entry) {
  return [
    '  {',
    `    id: ${entry.id},`,
    `    title: ${jsString(entry.title)},`,
    `    artist: ${jsString(entry.artist)},`,
    `    src: ${jsString(`/assets/songs/${entry.filename}`)},`,
    `    cover: ${jsString(entry.cover)},`,
    '    duration: 0',
    '  }'
  ].join('\n');
}

async function findYoutubeCover(query) {
  try {
    const apiKey = await getYoutubeApiKey();
    const response = await fetch(`https://www.youtube.com/youtubei/v1/search?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36'
      },
      body: JSON.stringify({
        context: {
          client: {
            clientName: 'WEB',
            clientVersion: '2.20240509.00.00'
          }
        },
        query
      })
    });

    if (response.ok) {
      const json = await response.json();
      const match = JSON.stringify(json).match(/"videoId":"([a-zA-Z0-9_-]{11})"/);
      if (match) {
        return `https://i.ytimg.com/vi/${match[1]}/maxresdefault.jpg`;
      }
    }
  } catch {
    // Fall through to the HTML search below.
  }

  const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
  const response = await fetch(url, {
    headers: {
      'accept-language': 'en-US,en;q=0.8,fr;q=0.6',
      'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36'
    }
  });

  if (!response.ok) {
    throw new Error(`YouTube search failed with HTTP ${response.status}`);
  }

  const html = await response.text();
  const ids = new Set();

  for (const match of html.matchAll(/"videoId":"([a-zA-Z0-9_-]{11})"/g)) {
    ids.add(match[1]);
  }

  for (const match of html.matchAll(/watch\?v=([a-zA-Z0-9_-]{11})/g)) {
    ids.add(match[1]);
  }

  const [firstId] = ids;
  if (!firstId) {
    throw new Error(`No YouTube video found for "${query}"`);
  }

  return `https://i.ytimg.com/vi/${firstId}/maxresdefault.jpg`;
}

async function getYoutubeApiKey() {
  if (youtubeApiKey) return youtubeApiKey;

  const response = await fetch('https://www.youtube.com', {
    headers: {
      'accept-language': 'en-US,en;q=0.8,fr;q=0.6',
      'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36'
    }
  });

  if (!response.ok) {
    throw new Error(`YouTube home failed with HTTP ${response.status}`);
  }

  const html = await response.text();
  const match = html.match(/"INNERTUBE_API_KEY":"([^"]+)"/);
  if (!match) {
    throw new Error('Could not find YouTube Innertube API key');
  }

  youtubeApiKey = match[1];
  return youtubeApiKey;
}

function getPlaylistBlocks(text) {
  return [...text.matchAll(/  \{\n    id: (\d+),\n    title: ("(?:\\.|[^"\\])*"),\n    artist: ("(?:\\.|[^"\\])*"),\n    src: ("(?:\\.|[^"\\])*"),\n    cover: ("(?:\\.|[^"\\])*"),\n    duration: ([^\n]+)\n  \}/g)].map((match) => ({
    block: match[0],
    id: Number(match[1]),
    title: JSON.parse(match[2]),
    artist: JSON.parse(match[3]),
    src: JSON.parse(match[4]),
    cover: JSON.parse(match[5])
  }));
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const dryRun = args.has('--dry-run');
  const noNetwork = args.has('--no-network');
  const coverOnly = args.has('--cover-only');
  const limitArg = process.argv.find((arg) => arg.startsWith('--limit='));
  const limit = limitArg ? Number(limitArg.split('=')[1]) : Infinity;
  const fallbackCover = '/assets/icons/musique.png';

  const text = fs.readFileSync(dataFile, 'utf8');

  if (coverOnly) {
    let updated = text;
    const blocks = getPlaylistBlocks(text)
      .filter((entry) => entry.cover === fallbackCover)
      .slice(0, limit);
    let updatedCovers = 0;

    for (const entry of blocks) {
      const searchQuery = entry.artist === 'Unknown' ? entry.title : `${entry.artist} ${entry.title}`;

      try {
        const cover = noNetwork ? fallbackCover : await findYoutubeCover(searchQuery);
        if (cover !== fallbackCover) {
          const replacement = entry.block.replace(
            `    cover: ${jsString(entry.cover)},`,
            `    cover: ${jsString(cover)},`
          );
          updated = updated.replace(entry.block, replacement);
          updatedCovers++;
        }
        await sleep(500);
      } catch (error) {
        console.warn(`cover still fallback: ${entry.src}: ${error.message}`);
      }
    }

    if (!dryRun) {
      fs.writeFileSync(dataFile, updated, 'utf8');
    }

    console.log(JSON.stringify({
      dryRun,
      checkedFallbacks: blocks.length,
      updatedCovers,
      remainingFallbacks: getPlaylistBlocks(updated).filter((entry) => entry.cover === fallbackCover).length
    }, null, 2));
    return;
  }

  const existing = getExistingSources(text);
  const files = fs.readdirSync(songsDir)
    .filter((name) => mediaExtensions.has(path.extname(name).toLowerCase()))
    .sort((a, b) => a.localeCompare(b, 'fr', { sensitivity: 'base' }));

  const missing = files.filter((name) => !existing.has(name)).slice(0, limit);
  let nextId = getLastId(text) + 1;
  const entries = [];

  for (const filename of missing) {
    const { artist, title } = splitArtistTitle(filename);
    const searchQuery = artist === 'Unknown' ? title : `${artist} ${title}`;
    let cover = fallbackCover;

    if (!noNetwork) {
      try {
        cover = await findYoutubeCover(searchQuery);
        await sleep(250);
      } catch (error) {
        console.warn(`cover fallback: ${filename}: ${error.message}`);
      }
    }

    entries.push({
      id: nextId++,
      title,
      artist,
      filename,
      cover
    });
  }

  if (!entries.length) {
    console.log('No missing media files found.');
    return;
  }

  const insertion = entries.map(playlistObject).join(',\n');
  const updated = text.replace(/\n\];\s*$/u, `,\n${insertion}\n];\n`);

  if (!dryRun) {
    fs.writeFileSync(dataFile, updated, 'utf8');
  }

  console.log(JSON.stringify({
    dryRun,
    totalMediaFiles: files.length,
    existingEntries: existing.size,
    addedEntries: entries.length,
    firstAddedId: entries[0].id,
    lastAddedId: entries.at(-1).id,
    remainingAfterRun: files.length - existing.size - entries.length,
    coverFallbacks: entries.filter((entry) => entry.cover === fallbackCover).length
  }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

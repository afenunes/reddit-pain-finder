import { XMLParser } from 'fast-xml-parser';

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
});

function cleanHtml(html) {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function extractEntries(xml) {
  if (!xml || !xml.trim()) return [];
  try {
    const json = parser.parse(xml);
    const entries = json?.feed?.entry;
    if (!entries) return [];
    return Array.isArray(entries) ? entries : [entries];
  } catch (e) {
    return [];
  }
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function searchSubreddits(subreddits, keywords) {
  const allPosts = [];
  const lowerKeywords = keywords.map(k => k.toLowerCase());

  for (let i = 0; i < subreddits.length; i++) {
    const trimmedSub = subreddits[i].trim();
    if (!trimmedSub) continue;

    if (i > 0) await sleep(7000);

    const res = await fetch(`https://www.reddit.com/r/${trimmedSub}/hot/.rss?limit=100`, {
      headers: { 'User-Agent': 'reddit-pain-finder/1.0' },
    });

    if (res.status !== 200) continue;

    const xml = await res.text();
    const entries = extractEntries(xml);
    const seen = new Set();

    for (const entry of entries) {
      if (seen.has(entry.id)) continue;
      seen.add(entry.id);

      const title = entry.title || '';
      const contentRaw = entry.content;
      let content = '';
      if (typeof contentRaw === 'string') {
        content = contentRaw;
      } else if (contentRaw?.['#text']) {
        content = contentRaw['#text'];
      }
      content = cleanHtml(content);

      const text = (title + ' ' + content).toLowerCase();
      if (!lowerKeywords.some(kw => text.includes(kw))) continue;

      const link = typeof entry.link === 'string' ? entry.link : entry.link?.['@_href'] || '';
      const author = entry.author?.name || 'unknown';

      allPosts.push({
        id: entry.id.replace('t3_', ''),
        title,
        selftext: content.substring(0, 500),
        subreddit: trimmedSub,
        author,
        score: 0,
        url: link,
        created_utc: Math.floor(new Date(entry.published || entry.updated || Date.now()).getTime() / 1000),
        num_comments: 0,
      });
    }
  }

  return allPosts;
}

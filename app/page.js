'use client';

import { useState } from 'react';

export default function Home() {
  const [subreddits, setSubreddits] = useState('');
  const [keywords, setKeywords] = useState('');
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searched, setSearched] = useState(false);

  async function handleSearch(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setPosts([]);
    setSearched(true);

    const subList = subreddits.split('\n').map(s => s.trim()).filter(Boolean);
    const kwList = keywords.split('\n').map(k => k.trim()).filter(Boolean);

    try {
      const res = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subreddits: subList, keywords: kwList }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Search failed');
      } else {
        setPosts(data.posts);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function downloadCSV() {
    const headers = ['subreddit', 'title', 'selftext', 'author', 'score', 'num_comments', 'url'];
    const rows = posts.map(p => [
      p.subreddit,
      `"${p.title.replace(/"/g, '""')}"`,
      `"${(p.selftext || '').replace(/"/g, '""')}"`,
      p.author,
      p.score,
      p.num_comments,
      p.url,
    ]);
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'reddit-pain-finder-results.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: 24, fontFamily: 'system-ui, sans-serif' }}>
      <h1 style={{ fontSize: 24, marginBottom: 8 }}>Reddit Pain Finder</h1>
      <p style={{ color: '#666', marginBottom: 24 }}>
        Find posts mentioning specific keywords across subreddits.
      </p>

      <form onSubmit={handleSearch} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', gap: 12 }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: 4, fontWeight: 600, fontSize: 14 }}>
              Subreddits (one per line)
            </label>
            <textarea
              value={subreddits}
              onChange={e => setSubreddits(e.target.value)}
              placeholder="entrepreneur&#10;startups&#10;smallbusiness"
              rows={5}
              style={{ width: '100%', padding: 8, fontSize: 14, border: '1px solid #ccc', borderRadius: 4, resize: 'vertical', fontFamily: 'monospace' }}
            />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: 4, fontWeight: 600, fontSize: 14 }}>
              Keywords (one per line)
            </label>
            <textarea
              value={keywords}
              onChange={e => setKeywords(e.target.value)}
              placeholder="annoying&#10;frustrating&#10;hate&#10;wish there was&#10;manual"
              rows={5}
              style={{ width: '100%', padding: 8, fontSize: 14, border: '1px solid #ccc', borderRadius: 4, resize: 'vertical', fontFamily: 'monospace' }}
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={loading}
          style={{
            padding: '10px 20px',
            fontSize: 16,
            fontWeight: 600,
            background: loading ? '#999' : '#0070f3',
            color: '#fff',
            border: 'none',
            borderRadius: 4,
            cursor: loading ? 'not-allowed' : 'pointer',
            alignSelf: 'flex-start',
          }}
        >
          {loading ? 'Searching...' : 'Search'}
        </button>
      </form>

      {error && (
        <div style={{ marginTop: 16, padding: 12, background: '#fff0f0', border: '1px solid #fcc', borderRadius: 4, color: '#c00' }}>
          Error: {error}
        </div>
      )}

      {loading && <p style={{ marginTop: 16, color: '#666' }}>Fetching posts from Reddit...</p>}

      {!loading && searched && (
        <div style={{ marginTop: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <strong>{posts.length} post{posts.length !== 1 ? 's' : ''} found</strong>
            {posts.length > 0 && (
              <button
                onClick={downloadCSV}
                style={{
                  padding: '6px 14px',
                  fontSize: 14,
                  background: '#28a745',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 4,
                  cursor: 'pointer',
                }}
              >
                Export CSV
              </button>
            )}
          </div>
          {posts.length > 0 && (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                <thead>
                  <tr style={{ background: '#f5f5f5' }}>
                    <th style={thStyle}>Subreddit</th>
                    <th style={thStyle}>Title</th>
                    <th style={{ ...thStyle, width: 60 }}>Score</th>
                    <th style={{ ...thStyle, width: 80 }}>Comments</th>
                    <th style={{ ...thStyle, width: 80 }}>Link</th>
                  </tr>
                </thead>
                <tbody>
                  {posts.map(post => (
                    <tr key={post.id} style={{ borderBottom: '1px solid #eee' }}>
                      <td style={tdStyle}>{post.subreddit}</td>
                      <td style={tdStyle}>{post.title}</td>
                      <td style={tdStyle}>{post.score}</td>
                      <td style={tdStyle}>{post.num_comments}</td>
                      <td style={tdStyle}>
                        <a href={post.url} target="_blank" rel="noopener noreferrer" style={{ color: '#0070f3' }}>
                          View
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {posts.length === 0 && <p style={{ color: '#666' }}>No matching posts found. Try different keywords or subreddits.</p>}
        </div>
      )}
    </div>
  );
}

const thStyle = {
  padding: '8px 12px',
  textAlign: 'left',
  fontWeight: 600,
  borderBottom: '2px solid #ddd',
};

const tdStyle = {
  padding: '8px 12px',
  verticalAlign: 'top',
};

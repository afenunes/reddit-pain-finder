import { NextResponse } from 'next/server';
import { searchSubreddits } from '@/lib/reddit';

export async function POST(request) {
  try {
    const body = await request.json();
    const { subreddits, keywords } = body;

    if (!subreddits || !keywords || !Array.isArray(subreddits) || !Array.isArray(keywords)) {
      return NextResponse.json(
        { error: 'subreddits and keywords must be arrays' },
        { status: 400 }
      );
    }

    if (subreddits.length === 0 || keywords.length === 0) {
      return NextResponse.json(
        { error: 'subreddits and keywords must not be empty' },
        { status: 400 }
      );
    }

    const cleanedSubs = subreddits.map(s => s.trim()).filter(Boolean);
    const cleanedKws = keywords.map(k => k.trim()).filter(Boolean);

    const posts = await searchSubreddits(cleanedSubs, cleanedKws);

    return NextResponse.json({ posts, total: posts.length });
  } catch (error) {
    console.error('Search error:', error);
    const message = error.message || 'Internal server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

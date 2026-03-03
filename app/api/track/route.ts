import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { tracking, type } = body;

    if (!tracking) {
      return NextResponse.json({ error: 'Tracking number is required' }, { status: 400 });
    }

    const response = await fetch('https://api.tajmex.com/all/parcels/search', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ tracking, type: type || 'air' }),
    });

    if (!response.ok) {
      return NextResponse.json({ error: 'Failed to fetch from tracking API' }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Tracking API Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

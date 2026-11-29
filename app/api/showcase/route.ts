import { NextResponse } from 'next/server';
import { getAllShowcaseCues } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const NO_CACHE_HEADERS = {
  'Content-Type': 'application/json',
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0, s-maxage=0',
  'Pragma': 'no-cache',
  'Expires': '0',
};

export async function GET() {
  try {
    const cues = await getAllShowcaseCues();
    return new NextResponse(
      JSON.stringify({ success: true, cues }),
      { status: 200, headers: NO_CACHE_HEADERS }
    );
  } catch (err: any) {
    console.error('Error fetching showcase cues:', err);
    return new NextResponse(
      JSON.stringify({ success: false, error: err?.message || 'Failed to fetch showcase cues' }),
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}

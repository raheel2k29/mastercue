import { NextRequest, NextResponse } from 'next/server';
import {
  getAllShowcaseCues,
  saveShowcaseCue,
  updateShowcaseCue,
  deleteShowcaseCue,
} from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const NO_CACHE_HEADERS = {
  'Content-Type': 'application/json',
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0, s-maxage=0',
  'Pragma': 'no-cache',
  'Expires': '0',
};

// GET: List all showcase cues for admin
export async function GET() {
  try {
    const user = getSessionUser();
    if (!user) {
      return new NextResponse(
        JSON.stringify({ success: false, error: 'Unauthorized: Admin authentication required' }),
        { status: 401, headers: NO_CACHE_HEADERS }
      );
    }

    const cues = await getAllShowcaseCues();
    return new NextResponse(
      JSON.stringify({ success: true, cues }),
      { status: 200, headers: NO_CACHE_HEADERS }
    );
  } catch (err: any) {
    console.error('Error fetching admin showcase cues:', err);
    return new NextResponse(
      JSON.stringify({ success: false, error: err?.message || 'Failed to fetch showcase cues' }),
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}

// POST: Upload and publish new custom cue build
export async function POST(req: NextRequest) {
  try {
    const user = getSessionUser();
    if (!user) {
      return new NextResponse(
        JSON.stringify({ success: false, error: 'Unauthorized: Admin authentication required' }),
        { status: 401, headers: NO_CACHE_HEADERS }
      );
    }

    const body = await req.json();
    const { title, description, imageUrl, specs } = body;

    if (!title || !title.trim()) {
      return new NextResponse(
        JSON.stringify({ success: false, error: 'Cue title is required' }),
        { status: 400, headers: NO_CACHE_HEADERS }
      );
    }

    if (!imageUrl || !imageUrl.trim()) {
      return new NextResponse(
        JSON.stringify({ success: false, error: 'An image or photo is required for the showcase build' }),
        { status: 400, headers: NO_CACHE_HEADERS }
      );
    }

    if (!specs || !specs.shaftWood) {
      return new NextResponse(
        JSON.stringify({ success: false, error: 'Cue specifications are required' }),
        { status: 400, headers: NO_CACHE_HEADERS }
      );
    }

    const cue = await saveShowcaseCue({
      title: title.trim(),
      subtitle: body.subtitle?.trim(),
      description: (description || '').trim(),
      imageUrl: imageUrl.trim(),
      galleryImages: Array.isArray(body.galleryImages) ? body.galleryImages : [],
      playerName: body.playerName?.trim(),
      dateCrafted: body.dateCrafted?.trim(),
      tags: Array.isArray(body.tags) ? body.tags : [],
      isFeatured: Boolean(body.isFeatured),
      specs: body.specs,
      cueConfig: body.cueConfig,
    });

    return new NextResponse(
      JSON.stringify({ success: true, cue }),
      { status: 201, headers: NO_CACHE_HEADERS }
    );
  } catch (err: any) {
    console.error('Error saving showcase cue:', err);
    return new NextResponse(
      JSON.stringify({ success: false, error: err?.message || 'Failed to create showcase cue' }),
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}

// PATCH: Update showcase cue
export async function PATCH(req: NextRequest) {
  try {
    const user = getSessionUser();
    if (!user) {
      return new NextResponse(
        JSON.stringify({ success: false, error: 'Unauthorized: Admin authentication required' }),
        { status: 401, headers: NO_CACHE_HEADERS }
      );
    }

    const body = await req.json();
    const { id, ...updates } = body;

    if (!id) {
      return new NextResponse(
        JSON.stringify({ success: false, error: 'Cue ID is required' }),
        { status: 400, headers: NO_CACHE_HEADERS }
      );
    }

    const updated = await updateShowcaseCue(id, updates);
    if (!updated) {
      return new NextResponse(
        JSON.stringify({ success: false, error: 'Showcase cue not found' }),
        { status: 404, headers: NO_CACHE_HEADERS }
      );
    }

    return new NextResponse(
      JSON.stringify({ success: true, cue: updated }),
      { status: 200, headers: NO_CACHE_HEADERS }
    );
  } catch (err: any) {
    console.error('Error updating showcase cue:', err);
    return new NextResponse(
      JSON.stringify({ success: false, error: err?.message || 'Failed to update showcase cue' }),
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}

// DELETE: Remove showcase cue
export async function DELETE(req: NextRequest) {
  try {
    const user = getSessionUser();
    if (!user) {
      return new NextResponse(
        JSON.stringify({ success: false, error: 'Unauthorized: Admin authentication required' }),
        { status: 401, headers: NO_CACHE_HEADERS }
      );
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return new NextResponse(
        JSON.stringify({ success: false, error: 'Cue ID is required' }),
        { status: 400, headers: NO_CACHE_HEADERS }
      );
    }

    await deleteShowcaseCue(id);
    return new NextResponse(
      JSON.stringify({ success: true, deleted: true }),
      { status: 200, headers: NO_CACHE_HEADERS }
    );
  } catch (err: any) {
    console.error('Error deleting showcase cue:', err);
    return new NextResponse(
      JSON.stringify({ success: false, error: err?.message || 'Failed to delete showcase cue' }),
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}

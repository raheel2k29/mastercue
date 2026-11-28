import { NextRequest, NextResponse } from 'next/server';
import { getAllConsultationRequests, updateConsultationStatus } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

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
    const user = getSessionUser();
    if (!user) {
      return new NextResponse(
        JSON.stringify({ success: false, error: 'Unauthorized: Admin authentication required' }),
        { status: 401, headers: NO_CACHE_HEADERS }
      );
    }

    const consultations = await getAllConsultationRequests();
    return new NextResponse(
      JSON.stringify({ success: true, consultations }),
      { status: 200, headers: NO_CACHE_HEADERS }
    );
  } catch (err: any) {
    console.error('Error fetching admin consultations:', err);
    return new NextResponse(
      JSON.stringify({ success: false, error: err?.message || 'Failed to fetch consultations' }),
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}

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
    const { id, status, adminNotes } = body;

    if (!id || !status) {
      return new NextResponse(
        JSON.stringify({ success: false, error: 'id and status are required' }),
        { status: 400, headers: NO_CACHE_HEADERS }
      );
    }

    const updated = await updateConsultationStatus(id, status, adminNotes);
    if (!updated) {
      return new NextResponse(
        JSON.stringify({ success: false, error: 'Consultation request not found' }),
        { status: 404, headers: NO_CACHE_HEADERS }
      );
    }

    return new NextResponse(
      JSON.stringify({ success: true, consultation: updated }),
      { status: 200, headers: NO_CACHE_HEADERS }
    );
  } catch (err: any) {
    console.error('Error updating consultation status:', err);
    return new NextResponse(
      JSON.stringify({ success: false, error: err?.message || 'Failed to update consultation' }),
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}

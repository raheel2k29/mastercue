import { NextRequest, NextResponse } from 'next/server';
import { saveConsultationRequest } from '@/lib/db';
import { CreateConsultationPayload } from '@/types/consultation';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as CreateConsultationPayload;

    if (!body.fullName || !body.fullName.trim()) {
      return NextResponse.json(
        { success: false, error: 'Full name is required.' },
        { status: 400 }
      );
    }

    if (!body.phone || !body.phone.trim()) {
      return NextResponse.json(
        { success: false, error: 'Phone number is required.' },
        { status: 400 }
      );
    }

    if (!body.email || !body.email.trim() || !body.email.includes('@')) {
      return NextResponse.json(
        { success: false, error: 'A valid email address is required.' },
        { status: 400 }
      );
    }

    const consultation = await saveConsultationRequest(body);

    return NextResponse.json(
      {
        success: true,
        message: 'Consultation request received successfully.',
        consultation,
      },
      { status: 201 }
    );
  } catch (err: any) {
    console.error('Error in POST /api/consultations:', err);
    return NextResponse.json(
      { success: false, error: err?.message || 'Failed to submit consultation request.' },
      { status: 500 }
    );
  }
}

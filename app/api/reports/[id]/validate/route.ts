import { NextRequest, NextResponse } from 'next/server';

// Mock validation - in production, update the database
const validationLog: any[] = [];

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { validatedBy, comments } = await request.json();

    if (!validatedBy) {
      return NextResponse.json(
        { message: 'Validator name is required' },
        { status: 400 }
      );
    }

    const validation = {
      reportId: id,
      validatedBy,
      comments: comments || '',
      validatedAt: new Date().toISOString(),
      status: 'approved',
    };

    validationLog.push(validation);

    return NextResponse.json({
      message: 'Report validated successfully',
      validation,
    });
  } catch (error) {
    console.error('Validation error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}

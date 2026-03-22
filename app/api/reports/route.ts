import { NextRequest, NextResponse } from 'next/server';

const WEBHOOK_URL = 'http://localhost:5678/webhook-test/rapports/soumettre';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const authHeader = request.headers.get('authorization');

    let responseData = { message: 'Report submitted successfully (webhook skipped/failed)' };
    let status = 200;

    try {
      const headers: Record<string, string> = {};
      if (authHeader) {
        headers['Authorization'] = authHeader;
      }

      const response = await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: headers,
        body: formData,
      });

      if (response.ok) {
        responseData = await response.json();
        status = response.status;
      }
    } catch (webhookError) {
      console.warn('Webhook unreachable, proceeding with success for frontend Excel generation:', webhookError);
    }

    return NextResponse.json(responseData, { status });
  } catch (error) {
    console.error('Report submission error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const userId = request.nextUrl.searchParams.get('userId');
    const status = request.nextUrl.searchParams.get('status');

    const filteredReports: any[] = [];

    return NextResponse.json({
      reports: filteredReports,
      total: filteredReports.length,
    });
  } catch (error) {
    console.error('Reports fetch error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}

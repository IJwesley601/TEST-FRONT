import { NextRequest, NextResponse } from 'next/server';

const API_URL = 'http://localhost:5678/webhook-test/auth/update-profile';

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');
        const role = searchParams.get('role')?.toLowerCase() || 'infirmier';

        if (!id) {
            return NextResponse.json({ message: 'ID is required' }, { status: 400 });
        }

        // Unified: both Major and Nurse use the same endpoint
        const targetUrl = `http://localhost:5678/webhook-test/get-infirmier-by-id/infirmiers/${id}`;

        console.log(`[API GET Profile] Fetching for role: ${role}, URL: ${targetUrl}`);

        const response = await fetch(targetUrl, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': request.headers.get('Authorization') || '',
            },
        });

        let data = await response.json();
        console.log('[API GET Profile] Backend RAW data:', data);

        // Unwrap n8n $json structure if present
        if (Array.isArray(data) && data[0]?.$json) {
            data = data[0].$json;
        } else if (data?.$json) {
            data = data.$json;
        }

        console.log('[API GET Profile] Backend UNWRAPPED data:', data);

        return NextResponse.json(data, { status: response.status });
    } catch (error) {
        console.error('Fetch profile error:', error);
        return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
    }
}

export async function PATCH(request: NextRequest) {
    try {
        const body = await request.json();
        const authHeader = request.headers.get('Authorization');

        const response = await fetch(API_URL, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': authHeader || '',
            },
            body: JSON.stringify(body),
        });

        let data = await response.json();
        console.log('[API PATCH Profile] Backend RAW data:', data);

        // Unwrap n8n $json structure if present
        if (Array.isArray(data) && data[0]?.$json) {
            data = data[0].$json;
        } else if (data?.$json) {
            data = data.$json;
        }

        console.log('[API PATCH Profile] Backend UNWRAPPED data:', data);

        return NextResponse.json(data, { status: response.status });
    } catch (error) {
        console.error('Profile update error:', error);
        return NextResponse.json(
            { message: 'Internal server error' },
            { status: 500 }
        );
    }
}

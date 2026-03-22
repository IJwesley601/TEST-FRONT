import { NextRequest, NextResponse } from 'next/server';

const API_URL = 'http://localhost:5678/webhook/major/rag-analyse';

export async function POST(request: NextRequest) {
    try {
        const authHeader = request.headers.get('Authorization');
        const body = await request.json();

        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...(authHeader ? { 'Authorization': authHeader } : {}),
            },
            body: JSON.stringify(body),
        });

        const data = await response.json();

        // The backend might return { response: "..." } or similar
        return NextResponse.json(data, { status: response.status });
    } catch (error) {
        console.error('Analysis error:', error);
        return NextResponse.json(
            { message: 'Internal server error while analyzing' },
            { status: 500 }
        );
    }
}

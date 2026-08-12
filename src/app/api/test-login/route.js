import { NextResponse } from 'next/server';

export async function GET(request) {
    try {
        const payload = {
            username: 'chinmaybelpatre@gmail.com',
            password: '12345678',
            role: 'employee'
        };

        const response = await fetch('http://localhost:3000/api/v1/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        const data = await response.json();
        return NextResponse.json({ status: response.status, data });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

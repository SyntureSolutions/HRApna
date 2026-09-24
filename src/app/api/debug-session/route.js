import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';

export async function GET(req) {
  const token = req.cookies.get('authToken')?.value;
  if (!token) return NextResponse.json({ error: 'No cookie', cookies: req.cookies.getAll().map(c => c.name) });
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return NextResponse.json({ decoded, tokenExists: true });
  } catch(e) {
    return NextResponse.json({ error: e.message, tokenExists: true, tokenLength: token.length });
  }
}
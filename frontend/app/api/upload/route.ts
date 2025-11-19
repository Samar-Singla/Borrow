// app/api/upload/route.ts

import { put } from '@vercel/blob';
import { NextResponse } from 'next/server';

export async function POST(request: Request): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);
  const filename = searchParams.get('filename');

  if (!filename || !request.body) {
    return NextResponse.json(
      { message: 'No filename or file body provided' },
      { status: 400 }
    );
  }

  // Upload the file to Vercel Blob
  const blob = await put(filename, request.body, {
    access: 'public', // Make the file publicly accessible
  });

  // Return the blob's data (including the new public URL)
  return NextResponse.json(blob);
}
import { NextResponse } from 'next/server';
import { getUploads } from '@/lib/storage';

export async function GET() {
  try {
    const uploads = getUploads();
    return NextResponse.json({ uploads });
  } catch (error) {
    console.error('Error fetching uploads:', error);
    return NextResponse.json(
      { error: 'Failed to fetch uploads' },
      { status: 500 }
    );
  }
}

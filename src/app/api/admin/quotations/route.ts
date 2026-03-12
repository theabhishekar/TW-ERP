import { NextResponse } from 'next/server';
import { zohoBooksService } from '@/lib/zoho-books';

export async function GET() {
  try {
    const estimates = await zohoBooksService.getEstimates();
    return NextResponse.json(estimates);
  } catch (error: any) {
    console.error('Error fetching estimates:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json();
    const result = await zohoBooksService.createEstimate(data);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Error creating estimate:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

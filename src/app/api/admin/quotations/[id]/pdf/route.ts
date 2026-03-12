import { NextRequest, NextResponse } from 'next/server';
import { zohoBooksService } from '@/lib/zoho-books';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json(
        { error: 'Quotation ID is required' },
        { status: 400 }
      );
    }

    const pdfBuffer = await zohoBooksService.getEstimatePdf(id);

    return new Response(pdfBuffer as any, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="quotation-${id}.pdf"`
      }
    });
  } catch (error: any) {
    console.error('Error fetching quotation PDF:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

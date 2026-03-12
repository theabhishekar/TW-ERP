import { NextResponse } from 'next/server';
import { zohoBooksService, HSN_MAPPINGS } from '@/lib/zoho-books';

export async function GET() {
  try {
    const [items, contacts] = await Promise.all([
      zohoBooksService.getItems(),
      zohoBooksService.getContacts()
    ]);

    return NextResponse.json({
      items,
      contacts,
      hsnMappings: HSN_MAPPINGS
    });
  } catch (error: any) {
    console.error('Error fetching metadata:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

import { db } from '@/lib/db';

export async function generateClientId(): Promise<string> {
  try {
    const currentYear = new Date().getFullYear();
    const nextYear = currentYear + 1;
    const fiscalYearString = `${currentYear.toString().slice(-2)}-${nextYear.toString().slice(-2)}`;

    console.log('Generating client ID for fiscal year:', fiscalYearString);

    // Get or create fiscal year record
    let fiscalYear = await db.fiscalYear.findUnique({
      where: { year: fiscalYearString }
    });

    console.log('Existing fiscal year:', fiscalYear);

    if (!fiscalYear) {
      console.log('Creating new fiscal year record');
      fiscalYear = await db.fiscalYear.create({
        data: {
          year: fiscalYearString,
          startDate: new Date(`${currentYear}-04-01`),
          endDate: new Date(`${nextYear}-03-31`),
          currentClientSeq: 0
        }
      });
      console.log('Created fiscal year:', fiscalYear);
    }

    // Increment and get next sequence number
    console.log('Updating fiscal year with increment');
    const updatedFiscalYear = await db.fiscalYear.update({
      where: { id: fiscalYear.id },
      data: { currentClientSeq: { increment: 1 } }
    });

    console.log('Updated fiscal year:', updatedFiscalYear);

    // Format: TW/ID/#0001
    const sequenceNumber = updatedFiscalYear.currentClientSeq
      .toString()
      .padStart(4, '0');
    const clientId = `TW/ID/#${sequenceNumber}`;
    console.log('Generated client ID:', clientId);
    return clientId;
  } catch (error) {
    console.error('Error in generateClientId:', error);
    throw error;
  }
}

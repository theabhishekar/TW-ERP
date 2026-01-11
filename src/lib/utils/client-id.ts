// @ts-nocheck
import { db } from '@/lib/db';

export async function generateClientId(): Promise<string> {
  const currentYear = new Date().getFullYear();
  const nextYear = currentYear + 1;
  const fiscalYearString = `${currentYear.toString().slice(-2)}-${nextYear.toString().slice(-2)}`;

  // Get or create fiscal year record
  let fiscalYear = await db.fiscalYear.findUnique({
    where: { year: fiscalYearString }
  });

  if (!fiscalYear) {
    fiscalYear = await db.fiscalYear.create({
      data: {
        year: fiscalYearString,
        startDate: new Date(`${currentYear}-04-01`),
        endDate: new Date(`${nextYear}-03-31`),
        currentClientSeq: 0
      }
    });
  }

  // Increment and get next sequence number
  const updatedFiscalYear = await db.fiscalYear.update({
    where: { id: fiscalYear.id },
    data: { currentClientSeq: { increment: 1 } }
  });

  // Format: TW/ID/#0001
  const sequenceNumber = updatedFiscalYear.currentClientSeq
    .toString()
    .padStart(4, '0');
  return `TW/ID/#${sequenceNumber}`;
}

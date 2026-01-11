// @ts-nocheck
export function getCurrentFiscalYear(): string {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1; // JavaScript months are 0-based

  // Fiscal year starts April 1st
  let fiscalYearStart: number;
  let fiscalYearEnd: number;

  if (currentMonth >= 4) {
    // After April, fiscal year is current year to next year
    fiscalYearStart = currentYear;
    fiscalYearEnd = currentYear + 1;
  } else {
    // Before April, fiscal year is previous year to current year
    fiscalYearStart = currentYear - 1;
    fiscalYearEnd = currentYear;
  }

  // Format as YY-YY
  const startYY = String(fiscalYearStart).slice(-2);
  const endYY = String(fiscalYearEnd).slice(-2);

  return `${startYY}-${endYY}`;
}

export function generateProjectNumber(sequence: number): string {
  const fiscalYear = getCurrentFiscalYear();
  const paddedSequence = String(sequence).padStart(4, '0');
  return `TW/${fiscalYear}/PD/#${paddedSequence}`;
}

export function generateOrderNumber(sequence: number): string {
  const fiscalYear = getCurrentFiscalYear();
  const paddedSequence = String(sequence).padStart(4, '0');
  return `TW/${fiscalYear}/FP/#${paddedSequence}`;
}

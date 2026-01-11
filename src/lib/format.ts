// @ts-nocheck
/**
 * HYDRATION-SAFE DATE FORMATTING UTILITIES
 *
 * These functions are designed to prevent hydration mismatches between server and client.
 * Key principles:
 * 1. Always use UTC timezone or explicit timezone specification
 * 2. For table cells and critical UI, use formatDateForTable() which is guaranteed safe
 * 3. Avoid Date.now() or new Date() without proper timezone handling in SSR components
 * 4. Test date formatting across different timezones in staging/production
 */

export function formatDate(
  date: Date | string | number | undefined,
  opts: Intl.DateTimeFormatOptions = {}
) {
  if (!date) return '';

  try {
    const dateObj = new Date(date);

    // Check if date is valid
    if (isNaN(dateObj.getTime())) {
      return '';
    }

    return new Intl.DateTimeFormat('en-US', {
      month: opts.month ?? 'long',
      day: opts.day ?? 'numeric',
      year: opts.year ?? 'numeric',
      timeZone: opts.timeZone ?? 'UTC', // Use UTC by default to ensure consistency
      ...opts
    }).format(dateObj);
  } catch (_err) {
    return '';
  }
}

// Helper function for short date format (MM/DD/YYYY) with consistent timezone
export function formatDateShort(
  date: Date | string | number | undefined,
  timeZone: string = 'UTC'
) {
  return formatDate(date, {
    month: 'numeric',
    day: 'numeric',
    year: 'numeric',
    timeZone
  });
}

// Helper function for ISO date string to avoid hydration issues
export function formatDateSafe(
  date: Date | string | number | undefined,
  opts: Intl.DateTimeFormatOptions = {}
) {
  if (!date) return '';

  try {
    const dateObj = new Date(date);

    // Check if date is valid
    if (isNaN(dateObj.getTime())) {
      return '';
    }

    // For client-side consistency, use the date parts directly
    // This prevents timezone conversion issues during hydration
    const year = dateObj.getUTCFullYear();
    const month = String(dateObj.getUTCMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getUTCDate()).padStart(2, '0');

    if (
      opts.month === 'numeric' &&
      opts.day === 'numeric' &&
      opts.year === 'numeric'
    ) {
      return `${month}/${day}/${year}`;
    }

    // For other formats, use Intl with explicit UTC timezone
    return new Intl.DateTimeFormat('en-US', {
      month: opts.month ?? 'long',
      day: opts.day ?? 'numeric',
      year: opts.year ?? 'numeric',
      timeZone: 'UTC',
      ...opts
    }).format(dateObj);
  } catch (_err) {
    return '';
  }
}

// Specialized function for table cells - guaranteed to be hydration-safe
export function formatDateForTable(
  date: Date | string | number | undefined
): string {
  if (!date) return '';

  try {
    const dateObj = new Date(date);

    // Check if date is valid
    if (isNaN(dateObj.getTime())) {
      return '';
    }

    // Use UTC date parts to avoid any timezone issues
    const year = dateObj.getUTCFullYear();
    const month = String(dateObj.getUTCMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getUTCDate()).padStart(2, '0');

    return `${month}/${day}/${year}`;
  } catch (_err) {
    return '';
  }
}

// Helper to format relative time (e.g., "2 hours ago") in a consistent way
export function formatRelativeTime(
  date: Date | string | number | undefined,
  baseDate: Date = new Date()
): string {
  if (!date) return '';

  try {
    const dateObj = new Date(date);
    const baseDateObj = new Date(baseDate);

    if (isNaN(dateObj.getTime()) || isNaN(baseDateObj.getTime())) {
      return '';
    }

    const diffMs = baseDateObj.getTime() - dateObj.getTime();
    const diffSeconds = Math.floor(diffMs / 1000);
    const diffMinutes = Math.floor(diffSeconds / 60);
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffDays > 0) {
      return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    } else if (diffHours > 0) {
      return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    } else if (diffMinutes > 0) {
      return `${diffMinutes} minute${diffMinutes > 1 ? 's' : ''} ago`;
    } else {
      return 'Just now';
    }
  } catch (_err) {
    return '';
  }
}

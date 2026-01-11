// @ts-nocheck
/**
 * Font loading utilities and fallback management
 */

// CSS fallback fonts for different categories
export const FONT_FALLBACKS = {
  sans: [
    'Inter',
    'system-ui',
    '-apple-system',
    'BlinkMacSystemFont',
    'Segoe UI',
    'Roboto',
    'sans-serif'
  ],
  mono: [
    'Monaco',
    'Menlo',
    'Ubuntu Mono',
    'Consolas',
    'Courier New',
    'monospace'
  ],
  serif: ['Georgia', 'Times', 'serif']
};

// Font loading status tracking
let fontLoadingErrors: Set<string> = new Set();

/**
 * Check if a font has failed to load
 */
export function hasFontLoadingError(fontFamily: string): boolean {
  return fontLoadingErrors.has(fontFamily);
}

/**
 * Mark a font as failed to load
 */
export function markFontAsError(fontFamily: string): void {
  fontLoadingErrors.add(fontFamily);
  console.warn(`Font loading failed: ${fontFamily}. Using fallback fonts.`);
}

/**
 * Clear font loading errors (useful for retries)
 */
export function clearFontErrors(): void {
  fontLoadingErrors.clear();
}

/**
 * Get fallback font stack for a font category
 */
export function getFallbackFonts(
  category: keyof typeof FONT_FALLBACKS
): string[] {
  return FONT_FALLBACKS[category];
}

/**
 * Check if Google Fonts API is accessible
 */
export async function testGoogleFontsConnection(): Promise<boolean> {
  try {
    const response = await fetch(
      'https://fonts.googleapis.com/css2?family=Inter:wght@400&display=swap',
      {
        method: 'HEAD',
        mode: 'no-cors'
      }
    );
    return true;
  } catch (error) {
    console.warn('Google Fonts connection test failed:', error);
    return false;
  }
}

/**
 * Preload critical fonts with error handling
 */
export function preloadFont(url: string, fontFamily: string): void {
  if (typeof window === 'undefined') return;

  const link = document.createElement('link');
  link.rel = 'preload';
  link.as = 'font';
  link.type = 'font/woff2';
  link.crossOrigin = 'anonymous';
  link.href = url;

  link.onerror = () => {
    markFontAsError(fontFamily);
    // Remove the failed preload link
    if (link.parentNode) {
      link.parentNode.removeChild(link);
    }
  };

  document.head.appendChild(link);
}

/**
 * Create a CSS font-face rule with fallbacks
 */
export function createFontFaceRule(
  fontFamily: string,
  src: string,
  fallbacks: string[] = FONT_FALLBACKS.sans
): string {
  return `
    @font-face {
      font-family: '${fontFamily}';
      src: ${src};
      font-display: swap;
    }
    
    .font-${fontFamily.toLowerCase().replace(/\s+/g, '-')}-fallback {
      font-family: ${[`'${fontFamily}'`, ...fallbacks].join(', ')};
    }
  `;
}

/**
 * Font loading monitoring utility
 */
export class FontLoadingMonitor {
  private loadedFonts = new Set<string>();
  private failedFonts = new Set<string>();
  private timeouts = new Map<string, NodeJS.Timeout>();

  constructor(private timeout: number = 3000) {}

  async waitForFont(fontFamily: string): Promise<boolean> {
    if (typeof window === 'undefined') return false;

    // Already loaded
    if (this.loadedFonts.has(fontFamily)) return true;

    // Already failed
    if (this.failedFonts.has(fontFamily)) return false;

    return new Promise((resolve) => {
      // Set timeout for font loading
      const timeoutId = setTimeout(() => {
        this.failedFonts.add(fontFamily);
        markFontAsError(fontFamily);
        resolve(false);
      }, this.timeout);

      this.timeouts.set(fontFamily, timeoutId);

      // Check if font is loaded using FontFace API
      if ('fonts' in document) {
        document.fonts
          .load(`1em ${fontFamily}`)
          .then(() => {
            const timeoutId = this.timeouts.get(fontFamily);
            if (timeoutId) {
              clearTimeout(timeoutId);
              this.timeouts.delete(fontFamily);
            }
            this.loadedFonts.add(fontFamily);
            resolve(true);
          })
          .catch(() => {
            this.failedFonts.add(fontFamily);
            markFontAsError(fontFamily);
            resolve(false);
          });
      } else {
        // Fallback for older browsers
        setTimeout(() => {
          this.loadedFonts.add(fontFamily);
          resolve(true);
        }, 100);
      }
    });
  }

  cleanup(): void {
    this.timeouts.forEach((timeout) => clearTimeout(timeout));
    this.timeouts.clear();
  }
}

// Global font loading monitor instance
export const fontMonitor = new FontLoadingMonitor();

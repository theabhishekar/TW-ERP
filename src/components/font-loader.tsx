// @ts-nocheck
'use client';

import React, { useEffect, useState } from 'react';
import { fontMonitor, hasFontLoadingError } from '@/lib/font-fallback';

interface FontLoaderProps {
  children: React.ReactNode;
  fonts?: string[];
  fallbackClass?: string;
  timeout?: number;
}

/**
 * FontLoader component that gracefully handles font loading failures
 * and applies fallback styles when fonts fail to load.
 */
export function FontLoader({
  children,
  fonts = [],
  fallbackClass = '',
  timeout = 3000
}: FontLoaderProps) {
  const [fontsLoaded, setFontsLoaded] = useState<boolean[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadFonts = async () => {
      if (fonts.length === 0) {
        setIsLoading(false);
        return;
      }

      try {
        const results = await Promise.allSettled(
          fonts.map((font: any) => fontMonitor.waitForFont(font))
        );

        const loadResults = results.map((result: any) =>
          result.status === 'fulfilled' ? result.value : false
        );

        setFontsLoaded(loadResults);
      } catch (error) {
        console.warn('Font loading error:', error);
        setFontsLoaded(fonts.map(() => false));
      } finally {
        setIsLoading(false);
      }
    };

    loadFonts();
  }, [fonts]);

  // Check if any primary fonts failed to load
  const hasFailedFonts = fonts.some((font) => hasFontLoadingError(font));
  const shouldUseFallback =
    hasFailedFonts || fontsLoaded.some((loaded) => !loaded);

  // Apply fallback class if fonts failed to load
  const className = shouldUseFallback && fallbackClass ? fallbackClass : '';

  if (isLoading && fonts.length > 0) {
    // Show loading state with system fonts
    return <div className='font-sans'>{children}</div>;
  }

  return <div className={className}>{children}</div>;
}

/**
 * Hook to check font loading status
 */
export function useFontLoading(fontFamily: string) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const checkFont = async () => {
      if (hasFontLoadingError(fontFamily)) {
        setHasError(true);
        return;
      }

      try {
        const loaded = await fontMonitor.waitForFont(fontFamily);
        setIsLoaded(loaded);
        if (!loaded) {
          setHasError(true);
        }
      } catch (error) {
        setHasError(true);
      }
    };

    checkFont();
  }, [fontFamily]);

  return { isLoaded, hasError };
}

/**
 * Component that automatically handles Noto Sans Mono fallbacks
 */
export function NotoSansMonoText({
  children,
  className = '',
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  const { hasError } = useFontLoading('Noto Sans Mono');

  const fontClass = hasError
    ? 'font-mono' // Use system monospace fonts
    : 'font-noto-mono'; // Use Noto Sans Mono

  return (
    <div className={`${fontClass} ${className}`.trim()} {...props}>
      {children}
    </div>
  );
}

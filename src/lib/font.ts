// @ts-nocheck
import {
  Geist,
  Geist_Mono,
  Instrument_Sans,
  Inter,
  Montserrat,
  Mulish,
  Noto_Sans_Mono
} from 'next/font/google';

import { cn } from '@/lib/utils';

const fontSans = Montserrat({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
  fallback: ['Inter', 'system-ui', '-apple-system', 'sans-serif']
});

const fontMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
  fallback: ['Monaco', 'Menlo', 'Ubuntu Mono', 'monospace']
});

const fontInstrument = Instrument_Sans({
  subsets: ['latin'],
  variable: '--font-instrument',
  display: 'swap',
  fallback: ['Inter', 'system-ui', '-apple-system', 'sans-serif']
});

const fontNotoMono = Noto_Sans_Mono({
  subsets: ['latin'],
  variable: '--font-noto-mono',
  display: 'swap',
  fallback: ['Monaco', 'Menlo', 'Ubuntu Mono', 'monospace']
});

const fontMullish = Mulish({
  subsets: ['latin'],
  variable: '--font-mullish',
  display: 'swap',
  fallback: ['Inter', 'system-ui', '-apple-system', 'sans-serif']
});

const fontInter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
  fallback: ['system-ui', '-apple-system', 'sans-serif']
});

const fontMontserrat = Montserrat({
  subsets: ['latin'],
  variable: '--font-montserrat',
  display: 'swap',
  fallback: ['Inter', 'system-ui', '-apple-system', 'sans-serif']
});

export const fontVariables = cn(
  fontSans.variable,
  fontMono.variable,
  fontInstrument.variable,
  fontNotoMono.variable,
  fontMullish.variable,
  fontInter.variable,
  fontMontserrat.variable
);

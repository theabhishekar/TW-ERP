// @ts-nocheck
'use client';

import { useThemeConfig } from '@/components/active-theme';
import { ClientOnly } from '@/components/client-only';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';

const DEFAULT_THEMES = [
  {
    name: 'Default',
    value: 'default'
  },
  // {
  //   name: 'Blue',
  //   value: 'blue'
  // },
  // {
  //   name: 'Green',
  //   value: 'green'
  // },
  // {
  //   name: 'Amber',
  //   value: 'amber'
  // },
  {
    name: 'Red',
    value: 'red'
  }
];

const SCALED_THEMES = [
  {
    name: 'Default',
    value: 'default-scaled'
  },
  {
    name: 'Blue',
    value: 'blue-scaled'
  }
];

const MONO_THEMES = [
  {
    name: 'Mono',
    value: 'mono-scaled'
  }
];

export function ThemeSelector() {
  const { activeTheme, setActiveTheme } = useThemeConfig();

  return (
    <div className='flex items-center gap-2'>
      <Label htmlFor='theme-selector' className='sr-only'>
        Theme
      </Label>
      <ClientOnly
        fallback={
          <div className='border-input data-[placeholder]:text-muted-foreground bg-background ring-offset-background flex h-10 w-full items-center justify-between rounded-md border px-3 py-2 text-sm'>
            <span className='text-muted-foreground hidden sm:block'>
              Select a theme:
            </span>
            <span className='text-muted-foreground block sm:hidden'>Theme</span>
            <span className='text-muted-foreground'>Default</span>
          </div>
        }
      >
        <Select value={activeTheme} onValueChange={setActiveTheme}>
          <SelectTrigger
            id='theme-selector'
            className='justify-start *:data-[slot=select-value]:w-12'
          >
            <span className='text-muted-foreground hidden sm:block'>
              Select a theme:
            </span>
            <span className='text-muted-foreground block sm:hidden'>Theme</span>
            <SelectValue placeholder='Select a theme' />
          </SelectTrigger>
          <SelectContent align='end'>
            <SelectGroup>
              <SelectLabel>Default</SelectLabel>
              {DEFAULT_THEMES.map((theme: any) => (
                <SelectItem key={theme.name} value={theme.value}>
                  {theme.name}
                </SelectItem>
              ))}
            </SelectGroup>
            <SelectSeparator />
            {/* <SelectGroup>
            <SelectLabel>Scaled</SelectLabel>
            {SCALED_THEMES.map((theme: any) => (
              <SelectItem key={theme.name} value={theme.value}>
                {theme.name}
              </SelectItem>
            ))}
          </SelectGroup>
          <SelectGroup>
            <SelectLabel>Monospaced</SelectLabel>
            {MONO_THEMES.map((theme: any) => (
              <SelectItem key={theme.name} value={theme.value}>
                {theme.name}
              </SelectItem>
            ))}
          </SelectGroup> */}
          </SelectContent>
        </Select>
      </ClientOnly>
    </div>
  );
}

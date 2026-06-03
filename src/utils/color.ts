import type { NoteColor } from '@/types';

export interface ColorMeta {
  name: NoteColor;
  label: string;
  bg: string;
  bgDark: string;
  border: string;
  borderDark: string;
  text: string;
  textDark: string;
}

export const NOTE_COLORS: ColorMeta[] = [
  {
    name: 'default',
    label: 'Default',
    bg: 'bg-white dark:bg-neutral-800',
    bgDark: 'dark:bg-neutral-800',
    border: 'border-neutral-200/70 dark:border-neutral-700',
    borderDark: 'dark:border-neutral-700',
    text: 'text-neutral-800 dark:text-neutral-100',
    textDark: 'dark:text-neutral-100',
  },
  {
    name: 'ivory',
    label: 'Ivory',
    bg: 'bg-[#faf6ef] dark:bg-[#3d3528]',
    bgDark: 'dark:bg-[#3d3528]',
    border: 'border-[#e7ddc7] dark:border-[#5a4d36]',
    borderDark: 'dark:border-[#5a4d36]',
    text: 'text-neutral-800 dark:text-neutral-100',
    textDark: 'dark:text-neutral-100',
  },
  {
    name: 'sand',
    label: 'Sand',
    bg: 'bg-[#f4ecdc] dark:bg-[#4a3f2c]',
    bgDark: 'dark:bg-[#4a3f2c]',
    border: 'border-[#e1d3b4] dark:border-[#66583b]',
    borderDark: 'dark:border-[#66583b]',
    text: 'text-neutral-800 dark:text-neutral-100',
    textDark: 'dark:text-neutral-100',
  },
  {
    name: 'mint',
    label: 'Mint',
    bg: 'bg-[#e3f3e8] dark:bg-[#243d2c]',
    bgDark: 'dark:bg-[#243d2c]',
    border: 'border-[#c2dfcc] dark:border-[#355740]',
    borderDark: 'dark:border-[#355740]',
    text: 'text-neutral-800 dark:text-neutral-100',
    textDark: 'dark:text-neutral-100',
  },
  {
    name: 'sky',
    label: 'Sky',
    bg: 'bg-[#e1effb] dark:bg-[#1f3550]',
    bgDark: 'dark:bg-[#1f3550]',
    border: 'border-[#bcd9f3] dark:border-[#2c4a6e]',
    borderDark: 'dark:border-[#2c4a6e]',
    text: 'text-neutral-800 dark:text-neutral-100',
    textDark: 'dark:text-neutral-100',
  },
  {
    name: 'lavender',
    label: 'Lavender',
    bg: 'bg-[#ebe6f7] dark:bg-[#33294a]',
    bgDark: 'dark:bg-[#33294a]',
    border: 'border-[#d3c8ec] dark:border-[#473767]',
    borderDark: 'dark:border-[#473767]',
    text: 'text-neutral-800 dark:text-neutral-100',
    textDark: 'dark:text-neutral-100',
  },
  {
    name: 'rose',
    label: 'Rose',
    bg: 'bg-[#f7e3e8] dark:bg-[#4a2832]',
    bgDark: 'dark:bg-[#4a2832]',
    border: 'border-[#ecbfca] dark:border-[#683745]',
    borderDark: 'dark:border-[#683745]',
    text: 'text-neutral-800 dark:text-neutral-100',
    textDark: 'dark:text-neutral-100',
  },
  {
    name: 'peach',
    label: 'Peach',
    bg: 'bg-[#fbe5d6] dark:bg-[#4a2e1d]',
    bgDark: 'dark:bg-[#4a2e1d]',
    border: 'border-[#f0c3a4] dark:border-[#683f28]',
    borderDark: 'dark:border-[#683f28]',
    text: 'text-neutral-800 dark:text-neutral-100',
    textDark: 'dark:text-neutral-100',
  },
  {
    name: 'slate',
    label: 'Slate',
    bg: 'bg-[#e2e5ea] dark:bg-[#2c313a]',
    bgDark: 'dark:bg-[#2c313a]',
    border: 'border-[#c1c7d2] dark:border-[#3e4452]',
    borderDark: 'dark:border-[#3e4452]',
    text: 'text-neutral-800 dark:text-neutral-100',
    textDark: 'dark:text-neutral-100',
  },
];

export const COLOR_MAP: Record<NoteColor, ColorMeta> = NOTE_COLORS.reduce(
  (acc, c) => ({ ...acc, [c.name]: c }),
  {} as Record<NoteColor, ColorMeta>,
);

export function getColorMeta(color: NoteColor | string | undefined): ColorMeta {
  return COLOR_MAP[(color as NoteColor) ?? 'default'] ?? COLOR_MAP.default;
}

export const COLOR_PALETTE: NoteColor[] = NOTE_COLORS.map((c) => c.name);

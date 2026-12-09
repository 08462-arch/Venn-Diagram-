import { BackgroundPattern, PageBackground } from '../types/vennify';

export interface BackgroundPreset {
  id: string;
  label: string;
  group: 'Christmas' | 'Pastel' | 'Clean & Paper' | 'Gradients';
  background: PageBackground;
}

export const BACKGROUND_PRESETS: BackgroundPreset[] = [
  // Christmas
  {
    id: 'bg-xmas-cream',
    label: 'Warm Holiday Cream',
    group: 'Christmas',
    background: {
      kind: 'solid',
      color: '#FBF8F1',
      pattern: 'none',
      imageOverlayOpacity: 0,
    },
  },
  {
    id: 'bg-xmas-snow',
    label: 'Winter Frost Snow',
    group: 'Christmas',
    background: {
      kind: 'gradient',
      color: '#EEF5F0',
      gradientCss: 'linear-gradient(135deg, #FBF8F1 0%, #E7F0EA 55%, #F8ECEA 100%)',
      pattern: 'snowflakes',
      imageOverlayOpacity: 0,
    },
  },
  {
    id: 'bg-xmas-evergreen',
    label: 'Soft Pine Mist',
    group: 'Christmas',
    background: {
      kind: 'gradient',
      color: '#E9F2EC',
      gradientCss: 'linear-gradient(160deg, #F4F9F5 0%, #DFEDE4 100%)',
      pattern: 'dots',
      imageOverlayOpacity: 0,
    },
  },
  {
    id: 'bg-xmas-cranberry',
    label: 'Cranberry & Gold',
    group: 'Christmas',
    background: {
      kind: 'gradient',
      color: '#FDF4F3',
      gradientCss: 'linear-gradient(135deg, #FFFDF9 0%, #FBEAE8 60%, #FBF3DF 100%)',
      pattern: 'stars',
      imageOverlayOpacity: 0,
    },
  },

  // Clean & Paper
  {
    id: 'bg-white',
    label: 'Pure Crisp White',
    group: 'Clean & Paper',
    background: {
      kind: 'solid',
      color: '#FFFFFF',
      pattern: 'none',
      imageOverlayOpacity: 0,
    },
  },
  {
    id: 'bg-grid-paper',
    label: 'Graph Studio Grid',
    group: 'Clean & Paper',
    background: {
      kind: 'solid',
      color: '#FCFBF7',
      pattern: 'grid',
      imageOverlayOpacity: 0,
    },
  },
  {
    id: 'bg-notebook',
    label: 'English Notebook',
    group: 'Clean & Paper',
    background: {
      kind: 'solid',
      color: '#FFFDF8',
      pattern: 'notebook',
      imageOverlayOpacity: 0,
    },
  },
  {
    id: 'bg-dots-sage',
    label: 'Dot Journal',
    group: 'Clean & Paper',
    background: {
      kind: 'solid',
      color: '#F7F9F7',
      pattern: 'dots',
      imageOverlayOpacity: 0,
    },
  },

  // Pastel
  {
    id: 'bg-pastel-mint',
    label: 'Mint Breeze',
    group: 'Pastel',
    background: {
      kind: 'solid',
      color: '#ECF7F1',
      pattern: 'none',
      imageOverlayOpacity: 0,
    },
  },
  {
    id: 'bg-pastel-blush',
    label: 'Warm Peach Blush',
    group: 'Pastel',
    background: {
      kind: 'solid',
      color: '#FDF0ED',
      pattern: 'none',
      imageOverlayOpacity: 0,
    },
  },
  {
    id: 'bg-pastel-butter',
    label: 'Soft Buttercream',
    group: 'Pastel',
    background: {
      kind: 'solid',
      color: '#FEF9E7',
      pattern: 'none',
      imageOverlayOpacity: 0,
    },
  },
  {
    id: 'bg-pastel-sky',
    label: 'Morning Sky',
    group: 'Pastel',
    background: {
      kind: 'solid',
      color: '#EEF6FB',
      pattern: 'none',
      imageOverlayOpacity: 0,
    },
  },

  // Gradients
  {
    id: 'bg-grad-meadow',
    label: 'Sage & Honey',
    group: 'Gradients',
    background: {
      kind: 'gradient',
      color: '#F3F8F4',
      gradientCss: 'linear-gradient(120deg, #EBF4EE 0%, #FDF8EB 100%)',
      pattern: 'none',
      imageOverlayOpacity: 0,
    },
  },
  {
    id: 'bg-grad-sunset',
    label: 'Rose & Cream',
    group: 'Gradients',
    background: {
      kind: 'gradient',
      color: '#FDF2F0',
      gradientCss: 'linear-gradient(120deg, #FDECE8 0%, #FBF8F1 50%, #F5EFE2 100%)',
      pattern: 'none',
      imageOverlayOpacity: 0,
    },
  },
  {
    id: 'bg-grad-frost',
    label: 'Arctic Pastel',
    group: 'Gradients',
    background: {
      kind: 'gradient',
      color: '#EEF5FA',
      gradientCss: 'linear-gradient(135deg, #EDF6FC 0%, #F3F8F4 100%)',
      pattern: 'dots',
      imageOverlayOpacity: 0,
    },
  },
];

export const PATTERN_OPTIONS: { id: BackgroundPattern; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'dots', label: 'Dots' },
  { id: 'grid', label: 'Grid' },
  { id: 'notebook', label: 'Notebook' },
  { id: 'stripes', label: 'Stripes' },
  { id: 'snowflakes', label: 'Snowflakes' },
  { id: 'stars', label: 'Holiday Stars' },
];

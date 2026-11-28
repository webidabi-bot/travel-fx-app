import { useColorScheme } from 'react-native';

import { fonts, palettes, radius, type Palette, type ThemeName } from './tokens';

export type Theme = { name: ThemeName; colors: Palette; fonts: typeof fonts; radius: typeof radius };

/** Match the phone's appearance setting. */
export function useTheme(): Theme {
  const scheme = useColorScheme();
  const name: ThemeName = scheme === 'light' ? 'light' : 'dark';
  return { name, colors: palettes[name], fonts, radius };
}

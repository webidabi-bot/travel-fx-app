import Svg, { Circle, Path } from 'react-native-svg';

type IconName = 'swapVertical' | 'swapHorizontal' | 'chevronDown' | 'back' | 'backspace' | 'search' | 'trip' | 'plus' | 'close';

const PATHS: Record<IconName, string[]> = {
  swapVertical: ['M7 4v16', 'm3 8 4-4 4 4', 'M17 20V4', 'm21 16-4 4-4-4'],
  swapHorizontal: ['M4 7h16', 'm16 3 4 4-4 4', 'M20 17H4', 'm8 21-4-4 4-4'],
  chevronDown: ['m6 9 6 6 6-6'],
  back: ['m15 18-6-6 6-6'],
  backspace: ['M21 5H9l-6 7 6 7h12z', 'm17 9-6 6', 'm11 9 6 6'],
  search: ['m20 20-3.5-3.5'],
  trip: ['M4 7h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z', 'M8 7V5h8v2', 'M3 13h18'],
  plus: ['M12 5v14', 'M5 12h14'],
  close: ['M6 6l12 12', 'M18 6 6 18'],
};

/** Stroke icons from the design, drawn in the given colour. */
export function Icon({ name, size = 18, color, strokeWidth = 2 }: { name: IconName; size?: number; color: string; strokeWidth?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      {name === 'search' ? <Circle cx={11} cy={11} r={7} /> : null}
      {PATHS[name].map((d) => (
        <Path key={d} d={d} />
      ))}
    </Svg>
  );
}

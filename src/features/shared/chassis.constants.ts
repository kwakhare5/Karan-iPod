export const CHASSIS_SPEC = {
  /** Outer aluminum body dimensions (4px grid, ~1:1.94 classic iPod ratio) */
  width: 360,
  height: 700,
  frameBorder: 4,

  /** Internal symmetrical padding around the display bezel and ClickWheel */
  paddingX: 16,
  paddingTop: 20,
  paddingBottom: 32,
  gap: 32,

  /** Display bezel (border-box: 320×356 outer -> 304×340 LCD viewport) */
  bezelBorder: 8,
  bezelWidth: 320,
  bezelHeight: 356,

  /** ClickWheel slot diameter */
  wheelSize: 252,

  /** Apple HIG concentric radii: innerRadius = outerRadius - inset */
  radiusOuter: 32,
  radiusInner: 28, // 32 - 4px frame border
  radiusBezel: 12, // 28 - 16px horizontal padding
  radiusScreen: 4, // 12 - 8px bezel border
} as const;

export interface ChassisFinish {
  gradient: string;
  borderColor: string;
  baseColor: string;
  highlightColor: string;
}

export const CHASSIS_FINISHES: Record<string, ChassisFinish> = {
  silver: {
    gradient: 'linear-gradient(197.05deg, #e8e8ea 3.73%, #b4b4b8 94.77%)',
    borderColor: '#c7c7cc',
    baseColor: '#d1d1d6',
    highlightColor: 'rgba(255, 255, 255, 0.95)',
  },
  blue: {
    gradient: 'linear-gradient(197.05deg, #a8ccff 3.73%, #5a94e6 94.77%)',
    borderColor: '#78a8e8',
    baseColor: '#7fb2f0',
    highlightColor: 'rgba(255, 255, 255, 0.78)',
  },
  yellow: {
    gradient: 'linear-gradient(197.05deg, #ffe966 3.73%, #f0b800 94.77%)',
    borderColor: '#e5b822',
    baseColor: '#ffd426',
    highlightColor: 'rgba(255, 255, 255, 0.8)',
  },
  pink: {
    gradient: 'linear-gradient(197.05deg, #ffd1da 3.73%, #e57a90 94.77%)',
    borderColor: '#e594a6',
    baseColor: '#f2a2b3',
    highlightColor: 'rgba(255, 255, 255, 0.8)',
  },
  red: {
    gradient: 'linear-gradient(197.05deg, #ff5e57 3.73%, #c92a2a 94.77%)',
    borderColor: '#d4423b',
    baseColor: '#e53935',
    highlightColor: 'rgba(255, 255, 255, 0.55)',
  },
};

export function getChassisFinish(color: string): ChassisFinish {
  return CHASSIS_FINISHES[color] || CHASSIS_FINISHES.silver;
}

/** Scale the physical chassis cleanly to fit mobile or desktop viewports. */
export function calculateChassisScale(): number {
  if (typeof window === 'undefined') return 0.75;

  const isMobile = window.innerWidth < 768;
  // Give desktop viewports extra breathing room around the drop shadow.
  const padding = isMobile ? 16 : 48;

  // Prefer visualViewport so iOS Safari/Chrome bars and keyboards don't clip the chassis.
  const viewWidth = window.visualViewport?.width || window.innerWidth;
  const viewHeight = window.visualViewport?.height || window.innerHeight;

  const wRatio = (viewWidth - padding) / CHASSIS_SPEC.width;
  const hRatio = (viewHeight - padding) / CHASSIS_SPEC.height;

  const maxScale = isMobile ? 0.95 : 1.2;
  const minScale = 0.3;

  return Math.max(minScale, Math.min(maxScale, wRatio, hRatio));
}

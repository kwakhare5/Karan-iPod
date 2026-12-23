import { ReactNode } from 'react';
import { CHASSIS_SPEC, getChassisFinish } from '../chassis.constants';

interface IPodChassisProps {
  color: string;
  scale: number;
  isBooting: boolean;
  isDimmed: boolean;
  screen: ReactNode;
  wheel: ReactNode;
}

const ALUMINUM_NOISE_DATA_URI =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.14'/%3E%3C/svg%3E\")";

/**
 * Hardware-native iPod Classic body shell.
 * Uses strict border-box sizing, a 4px layout grid, and Apple HIG concentric radii.
 */
export const IPodChassis = ({
  color,
  scale,
  isBooting,
  isDimmed,
  screen,
  wheel,
}: IPodChassisProps) => {
  const finish = getChassisFinish(color);

  return (
    <div
      style={{
        width: CHASSIS_SPEC.width * scale,
        height: CHASSIS_SPEC.height * scale,
        position: 'relative',
        flexShrink: 0,
      }}
    >
      <div
        className="relative flex flex-col items-center overflow-hidden box-border"
        style={{
          width: CHASSIS_SPEC.width,
          height: CHASSIS_SPEC.height,
          borderRadius: CHASSIS_SPEC.radiusOuter,
          border: `${CHASSIS_SPEC.frameBorder}px solid ${finish.borderColor}`,
          paddingTop: CHASSIS_SPEC.paddingTop,
          paddingRight: CHASSIS_SPEC.paddingX,
          paddingBottom: CHASSIS_SPEC.paddingBottom,
          paddingLeft: CHASSIS_SPEC.paddingX,
          gap: CHASSIS_SPEC.gap,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
          transition: 'transform 0.1s ease-out',
          backgroundColor: finish.baseColor,
          backgroundImage: `${ALUMINUM_NOISE_DATA_URI}, radial-gradient(22% 8% at 50% 64%, rgba(0, 0, 0, 0.1) 0%, rgba(0, 0, 0, 0) 88%), ${finish.gradient}`,
          backgroundBlendMode: 'overlay, normal, normal',
          boxShadow: [
            '0 28px 60px -16px rgba(0, 0, 0, 0.35)',
            '0 12px 24px -12px rgba(0, 0, 0, 0.2)',
            `inset 4px 4px 20px ${finish.highlightColor}`,
            'inset 0 0 28px rgba(233, 230, 224, 0.45)',
            'inset 6px -48px 90px rgba(46, 45, 45, 0.55)',
          ].join(', '),
        }}
      >
        {/* Recessed Glass Display Bezel */}
        <div
          className="relative shrink-0 overflow-hidden box-border bg-black"
          style={{
            width: CHASSIS_SPEC.bezelWidth,
            height: CHASSIS_SPEC.bezelHeight,
            border: `${CHASSIS_SPEC.bezelBorder}px solid #000000`,
            borderRadius: CHASSIS_SPEC.radiusBezel,
            boxShadow:
              'inset 0 0 0 1px rgba(255, 255, 255, 0.08), 0 1px 0 rgba(255, 255, 255, 0.35)',
          }}
        >
          <div
            className="relative w-full h-full flex flex-col overflow-hidden bg-white text-black"
            style={{ borderRadius: CHASSIS_SPEC.radiusScreen }}
          >
            {screen}

            {/* Subtle diagonal glass reflection when powered on */}
            {!isBooting && (
              <div
                className="absolute inset-0 pointer-events-none z-50"
                style={{
                  background:
                    'conic-gradient(from 227.11deg at 67.66% 38.91%, #FFFFFF 0deg, rgba(255, 255, 255, 0) 360deg)',
                  backgroundBlendMode: 'lighten',
                  opacity: 0.08,
                  borderRadius: CHASSIS_SPEC.radiusScreen,
                }}
              />
            )}

            {/* Backlight sleep dimmer */}
            {isDimmed && (
              <div
                className="absolute inset-0 z-60 pointer-events-none"
                style={{
                  background: 'rgba(0, 0, 0, 0.7)',
                  transition: 'opacity 0.5s ease',
                  borderRadius: CHASSIS_SPEC.radiusScreen,
                }}
              />
            )}
          </div>
        </div>

        {/* ClickWheel Slot */}
        <div
          className="relative shrink-0 rounded-full"
          style={{
            width: CHASSIS_SPEC.wheelSize,
            height: CHASSIS_SPEC.wheelSize,
          }}
        >
          {wheel}
        </div>
      </div>
    </div>
  );
};

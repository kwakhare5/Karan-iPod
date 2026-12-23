import React, { useState, useEffect } from 'react';

interface StatusBarProps {
  title: string;
  isPlaying?: boolean;
  batteryLevel?: number;
  theme?: 'light' | 'dark';
  background?: string;
  hasActiveTrack?: boolean;
}

const BatteryIcon: React.FC<{ level: number; isDark: boolean }> = ({ level, isDark }) => {
  const clamped = Math.max(0, Math.min(100, level));
  const fillWidth = Math.max(0, Math.round((clamped / 100) * 18));
  const fillColor = clamped < 20 ? 'var(--apple-red)' : 'var(--apple-green)';
  const strokeColor = isDark ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.45)';

  return (
    <svg width="26" height="12" viewBox="0 0 26 12" fill="none" aria-label={`Battery ${clamped}%`}>
      {/* Outer rounded shell */}
      <rect
        x="0.75"
        y="0.75"
        width="21.5"
        height="10.5"
        rx="2.5"
        stroke={strokeColor}
        strokeWidth="1.25"
      />
      {/* Proportional charge fill */}
      <rect
        x="2.5"
        y="2.5"
        width={fillWidth}
        height="7"
        rx="1.2"
        fill={fillColor}
        style={{ transition: 'width 0.35s ease, fill 0.35s ease' }}
      />
      {/* Terminal cap */}
      <path d="M24 3.75v4.5a1.25 1.25 0 0 0 0-4.5Z" fill={strokeColor} />
    </svg>
  );
};

interface BatteryManagerLike {
  level: number;
  addEventListener: (event: string, listener: () => void) => void;
  removeEventListener: (event: string, listener: () => void) => void;
}

export const StatusBar: React.FC<StatusBarProps> = React.memo(
  ({
    title,
    isPlaying = false,
    batteryLevel = 80,
    theme = 'light',
    background,
    hasActiveTrack = false,
  }: StatusBarProps) => {
    const [time, setTime] = useState('');
    const [liveBattery, setLiveBattery] = useState<number | null>(null);

    useEffect(() => {
      const updateTime = () => {
        const now = new Date();
        setTime(now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }));
      };
      updateTime();
      const interval = setInterval(updateTime, 1000);
      return () => clearInterval(interval);
    }, []);

    useEffect(() => {
      const nav = navigator as Navigator & { getBattery?: () => Promise<BatteryManagerLike> };
      if (typeof nav.getBattery !== 'function') return;

      let active = true;
      let battery: BatteryManagerLike | null = null;
      const syncLevel = () => {
        if (active && battery) {
          setLiveBattery(Math.round(battery.level * 100));
        }
      };

      nav
        .getBattery()
        .then((b) => {
          battery = b;
          syncLevel();
          b.addEventListener('levelchange', syncLevel);
        })
        .catch(() => {
          // Ignore if browser blocks Battery Status API
        });

      return () => {
        active = false;
        battery?.removeEventListener('levelchange', syncLevel);
      };
    }, []);

    const effectiveBattery = liveBattery ?? batteryLevel;

    const isDark = theme === 'dark';
    const defaultLightBg = 'linear-gradient(180deg, #F0F0F0 0%, #C8C8C8 100%)';
    const defaultDarkBg = 'linear-gradient(180deg, #505050 0%, #292929 100%)';
    const activeBackground = background || (isDark ? defaultDarkBg : defaultLightBg);
    const textColor = isDark ? '#FFFFFF' : '#000000';

    return (
      <div
        className="w-full flex items-center justify-between shrink-0 z-20 select-none overflow-hidden box-border"
        style={{
          height: '36px',
          background: activeBackground,
          padding: '0 10px',
          borderBottom: '1px solid rgba(0, 0, 0, 0.16)',
        }}
      >
        {/* Left - Clock */}
        <div className="flex items-center h-full shrink-0" style={{ width: '68px' }}>
          <span
            className="tabular-nums font-bold whitespace-nowrap leading-none"
            style={{
              fontSize: '13px',
              color: textColor,
              letterSpacing: '-0.02em',
            }}
          >
            {time}
          </span>
        </div>

        {/* Center - Title */}
        <div className="flex-1 flex items-center justify-center h-full overflow-hidden px-1">
          <span
            className="font-bold whitespace-nowrap overflow-hidden text-ellipsis leading-none"
            style={{
              fontSize: '15px',
              color: textColor,
              letterSpacing: '-0.015em',
            }}
          >
            {title}
          </span>
        </div>

        {/* Right - Equalizer indicator + crisp SVG Battery */}
        <div
          className="flex justify-end items-center h-full shrink-0"
          style={{ width: '68px', gap: '8px' }}
        >
          <div
            className="flex items-center justify-center shrink-0"
            style={{ width: '18px', height: '12px' }}
          >
            <div className="flex items-center justify-center h-full" style={{ gap: '2px' }}>
              {isPlaying ? (
                <>
                  <div
                    className="ipod-eq-bar ipod-eq-1"
                    style={{ height: '5px', background: textColor }}
                  />
                  <div
                    className="ipod-eq-bar ipod-eq-2"
                    style={{ height: '8px', background: textColor }}
                  />
                  <div
                    className="ipod-eq-bar ipod-eq-3"
                    style={{ height: '11px', background: textColor }}
                  />
                  <div
                    className="ipod-eq-bar ipod-eq-2"
                    style={{ height: '8px', background: textColor }}
                  />
                  <div
                    className="ipod-eq-bar ipod-eq-1"
                    style={{ height: '5px', background: textColor }}
                  />
                </>
              ) : hasActiveTrack ? (
                <>
                  <div className="ipod-eq-bar" style={{ height: '5px', background: textColor }} />
                  <div className="ipod-eq-bar" style={{ height: '8px', background: textColor }} />
                  <div className="ipod-eq-bar" style={{ height: '11px', background: textColor }} />
                  <div className="ipod-eq-bar" style={{ height: '8px', background: textColor }} />
                  <div className="ipod-eq-bar" style={{ height: '5px', background: textColor }} />
                </>
              ) : null}
            </div>
          </div>

          <BatteryIcon level={effectiveBattery} isDark={isDark} />
        </div>
      </div>
    );
  },
);

import React, { useState, useEffect } from 'react';

interface StatusBarProps {
  title: string;
  isPlaying?: boolean;
  batteryLevel?: number;
  theme?: 'light' | 'dark';
  background?: string;
  hasActiveTrack?: boolean;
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

    useEffect(() => {
      const updateTime = () => {
        const now = new Date();
        setTime(now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }));
      };
      updateTime();
      const interval = setInterval(updateTime, 1000);
      return () => clearInterval(interval);
    }, []);

    const defaultLightBg = 'linear-gradient(180deg, #F0F0F0 0%, #C8C8C8 100%)';
    const defaultDarkBg = 'linear-gradient(180deg, #505050 0%, #292929 100%)';
    const activeBackground = background || (theme === 'dark' ? defaultDarkBg : defaultLightBg);
    const textColor = theme === 'dark' ? '#FFFFFF' : '#000000';
    const batteryColor = batteryLevel < 20 ? 'var(--apple-red)' : 'var(--apple-green)';
    const batteryBorder = theme === 'dark' ? 'rgba(255, 255, 255, 0.46)' : 'rgba(0, 0, 0, 0.46)';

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
            className="tabular-nums font-bold whitespace-nowrap"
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
            className="font-bold whitespace-nowrap overflow-hidden text-ellipsis"
            style={{
              fontSize: '15px',
              color: textColor,
              letterSpacing: '-0.015em',
            }}
          >
            {title}
          </span>
        </div>

        {/* Right - Equalizer indicator + Battery */}
        <div
          className="flex justify-end items-center h-full shrink-0"
          style={{ width: '68px', gap: '8px' }}
        >
          <div
            className="flex items-center justify-center shrink-0"
            style={{ width: '18px', height: '14px' }}
          >
            <div className="flex items-center justify-center h-full" style={{ gap: '2px' }}>
              {isPlaying ? (
                <>
                  <div
                    className="ipod-eq-bar ipod-eq-1"
                    style={{ height: '6px', background: textColor }}
                  />
                  <div
                    className="ipod-eq-bar ipod-eq-2"
                    style={{ height: '10px', background: textColor }}
                  />
                  <div
                    className="ipod-eq-bar ipod-eq-3"
                    style={{ height: '14px', background: textColor }}
                  />
                  <div
                    className="ipod-eq-bar ipod-eq-2"
                    style={{ height: '10px', background: textColor }}
                  />
                  <div
                    className="ipod-eq-bar ipod-eq-1"
                    style={{ height: '6px', background: textColor }}
                  />
                </>
              ) : hasActiveTrack ? (
                <>
                  <div className="ipod-eq-bar" style={{ height: '6px', background: textColor }} />
                  <div className="ipod-eq-bar" style={{ height: '10px', background: textColor }} />
                  <div className="ipod-eq-bar" style={{ height: '14px', background: textColor }} />
                  <div className="ipod-eq-bar" style={{ height: '10px', background: textColor }} />
                  <div className="ipod-eq-bar" style={{ height: '6px', background: textColor }} />
                </>
              ) : null}
            </div>
          </div>

          {/* Battery Icon */}
          <div className="flex items-center relative mr-1" style={{ height: '12px' }}>
            <div
              className="flex items-center box-border"
              style={{
                width: '24px',
                height: '12px',
                border: `1.5px solid ${batteryBorder}`,
                borderRadius: '3px',
                padding: '1.5px',
              }}
            >
              <div
                style={{
                  width: `${Math.round(batteryLevel / 2) * 2}%`,
                  height: '100%',
                  background: batteryColor,
                  borderRadius: '1px',
                  transition: 'width 0.4s ease, background-color 0.4s ease',
                }}
              />
            </div>
            <div
              style={{
                position: 'absolute',
                right: '-3px',
                top: '3px',
                width: '2px',
                height: '6px',
                background: batteryBorder,
                borderRadius: '0 2px 2px 0',
              }}
            />
          </div>
        </div>
      </div>
    );
  },
);

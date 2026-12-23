# Karan's iPod — Apple HIG Design System (v2.0.0)

This project follows **Apple's Human Interface Guidelines (HIG)**—adapted for a classic iPod Classic hardware-native web experience across iPhone (iOS Safari / PWA) and desktop.

Core principles: **Clarity**, **Deference**, and **Depth**.

---

## 1. Typography (SF Pro System Stack)

Instead of loading third-party fonts over the network, the app uses Apple's native **San Francisco (SF Pro)** system font on iPhone/iPad/macOS, with crisp cross-platform fallbacks.

- **UI Sans (`--font-sans`)**: `-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'SF Pro Display', 'Helvetica Neue', system-ui, sans-serif`
- **Display (`--font-display`)**: `-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', 'Helvetica Neue', system-ui, sans-serif`
- **Mono (`--font-mono`)**: `'SF Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace` (use `.tabular-nums` for clocks and playback timestamps)

### iOS Dynamic Type Scale (Default)

| Token | Size | Typical Usage | Weight | Tracking |
| :-- | :-- | :-- | :-- | :-- |
| `--type-large-title` | `34px` | Top-level headers | Bold (`700`) | `-0.025em` |
| `--type-title-1` | `28px` | Section titles | Bold (`700`) | `-0.022em` |
| `--type-title-2` | `22px` | View headers | Semibold (`600`) | `-0.02em` |
| `--type-headline` | `17px` | Menu row titles, emphasis | Semibold (`600`) | `-0.015em` |
| `--type-body` | `17px` | Primary body copy | Regular (`400`) | `-0.015em` |
| `--type-callout` | `16px` | Secondary highlights | Regular (`400`) | `-0.012em` |
| `--type-subhead` | `15px` | Artist/album subtitles | Regular (`400`) | `-0.01em` |
| `--type-footnote` | `13px` | Metadata, timestamps | Regular (`400`) | `-0.006em` |
| `--type-caption-1` | `12px` | Status indicators | Medium (`500`) | `0` |
| `--type-caption-2` | `11px` | Micro labels | Medium (`500`) | `0.005em` |

---

## 2. Color Palette (Apple Semantic System Colors)

Defined as CSS custom properties in [`src/index.css`](src/index.css). Design to **semantic roles** rather than hardcoded hex values so light/dark mode (`.apple-dark`) works automatically.

> Note: Apple does not publish guaranteed hex values because system colors adapt dynamically to appearance and contrast. Values below are the standard community-measured HIG equivalents.

### Accent Colors

| Variable | Light | Dark | Role |
| :-- | :-- | :-- | :-- |
| `--apple-blue` | `#007AFF` | `#0A84FF` | Primary action, active selection, scrubber |
| `--apple-red` | `#FF3B30` | `#FF453A` | Destructive actions, errors, favorites |
| `--apple-green` | `#34C759` | `#30D158` | Online / battery / active playback status |
| `--apple-orange` | `#FF9500` | `#FF9F0A` | Warnings, highlights |
| `--apple-yellow` | `#FFCC00` | `#FFD60A` | Accents |
| `--apple-pink` | `#FF2D55` | `#FF375F` | Apple Music-style accent / likes |
| `--apple-purple` | `#AF52DE` | `#BF5AF2` | Media accents |
| `--apple-indigo` | `#5856D6` | `#5E5CE6` | Secondary accents |
| `--apple-teal` | `#5AC8FA` | `#64D2FF` | Info / connectivity |

### Surfaces, Labels & Separators

| Variable | Light | Dark | Usage |
| :-- | :-- | :-- | :-- |
| `--apple-bg` | `#FFFFFF` | `#000000` | Primary screen surface |
| `--apple-bg-secondary` | `#F2F2F7` | `#1C1C1E` | Search inputs, secondary panels |
| `--apple-bg-grouped` | `#F2F2F7` | `#000000` | Outer canvas / grouped lists |
| `--apple-label` | `#000000` | `#FFFFFF` | Primary text |
| `--apple-label-secondary` | `rgba(60,60,67,0.6)` | `rgba(235,235,245,0.6)` | Subtitles, metadata |
| `--apple-label-tertiary` | `rgba(60,60,67,0.3)` | `rgba(235,235,245,0.3)` | Placeholders, disabled |
| `--apple-separator` | `rgba(60,60,67,0.29)` | `rgba(84,84,88,0.65)` | Hairline dividers |
| `--apple-gray` | `#8E8E93` | `#8E8E93` | Icons, secondary chrome |
| `--apple-gray-5` | `#E5E5EA` | `#2C2C2E` | Subtle borders |

### Legacy Aliases

Existing `--ipod-*` tokens map directly to the `--apple-*` semantic tokens so existing components stay consistent:
- `--ipod-blue` → `--apple-blue`
- `--ipod-bg-white` → `--apple-bg`
- `--ipod-bg-gray` → `--apple-bg-secondary`
- `--ipod-border` → `--apple-gray-5`
- `--ipod-text-primary` → `--apple-label`
- `--ipod-text-secondary` → `--apple-gray`
- `--ipod-text-tertiary` → `--apple-gray-2`

---

## 3. Materials, Radii & Touch Targets

- **Minimum tap target**: `44px × 44px` (`--touch-target-min`)
- **Corner radii**: `--radius-control` (`10px`), `--radius-card` (`12px`), `--radius-sheet` (`16px`)
- **Translucent glass material**: `.apple-material` (`backdrop-filter: blur(20px) saturate(180%)`) for status bars and overlays
- **iOS safe areas**: Handled via `viewport-fit=cover` and `env(safe-area-inset-*)` in `index.html` and `src/index.css`

---

## 4. Iconography & Feedback

- **Icons**: `lucide-react` (2.0px stroke) and `@phosphor-icons/react` (solid playback glyphs on the ClickWheel)
- **ClickWheel sensitivity**: `20°` per scroll step
- **Transitions**: Snappy `duration-75` / `duration-150` hardware feel with `active:brightness-95`
- **Persistence prefix**: `ipod_` for all `localStorage` keys (`ipod_chassis_color`, `ipod_favorites_v2`, `ipod_library_songs`)

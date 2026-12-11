import type { SVGProps } from 'react';

type P = SVGProps<SVGSVGElement> & { size?: number };
const base = (size = 22, p: P) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
  ...p,
});

export const IconHome = ({ size, ...p }: P) => (
  <svg {...base(size, p)}><path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5H15v-6h-6v6H5.5A1.5 1.5 0 0 1 4 19z" /></svg>
);
export const IconGames = ({ size, ...p }: P) => (
  <svg {...base(size, p)}>
    <path d="M7.5 8h9a4.5 4.5 0 0 1 4.4 5.4l-.7 3.3a2.4 2.4 0 0 1-4.1 1.1L14.4 16H9.6l-1.7 1.8a2.4 2.4 0 0 1-4.1-1.1l-.7-3.3A4.5 4.5 0 0 1 7.5 8z" />
    <path d="M8 10.8v3M6.5 12.3h3" /><circle cx="15.6" cy="11.4" r=".6" fill="currentColor" /><circle cx="17.3" cy="13.3" r=".6" fill="currentColor" />
  </svg>
);
export const IconDaily = ({ size, ...p }: P) => (
  <svg {...base(size, p)}>
    <rect x="4" y="5.5" width="16" height="14.5" rx="3" /><path d="M8 3.5v4M16 3.5v4M4 10h16" />
    <path d="m12 12.6.9 1.8 2 .3-1.45 1.4.35 2-1.8-.95-1.8.95.35-2-1.45-1.4 2-.3z" fill="currentColor" stroke="none" />
  </svg>
);
export const IconProfile = ({ size, ...p }: P) => (
  <svg {...base(size, p)}><circle cx="12" cy="8.5" r="3.8" /><path d="M4.5 20c1.2-3.6 4-5.2 7.5-5.2s6.3 1.6 7.5 5.2" /></svg>
);
export const IconPause = ({ size, ...p }: P) => (
  <svg {...base(size, p)}><path d="M9 6.5v11M15 6.5v11" strokeWidth={2.6} /></svg>
);
export const IconPlay = ({ size, ...p }: P) => (
  <svg {...base(size, p)}><path d="M8 5.8v12.4a.8.8 0 0 0 1.2.7l10-6.2a.8.8 0 0 0 0-1.4l-10-6.2A.8.8 0 0 0 8 5.8z" fill="currentColor" /></svg>
);
export const IconBack = ({ size, ...p }: P) => (
  <svg {...base(size, p)}><path d="M15 5l-7 7 7 7" strokeWidth={2} /></svg>
);
export const IconClose = ({ size, ...p }: P) => (
  <svg {...base(size, p)}><path d="M6 6l12 12M18 6 6 18" strokeWidth={2} /></svg>
);
export const IconUndo = ({ size, ...p }: P) => (
  <svg {...base(size, p)}><path d="M9 14 4.5 9.5 9 5" strokeWidth={2} /><path d="M4.5 9.5H14a5.5 5.5 0 0 1 0 11h-3" strokeWidth={2} /></svg>
);
export const IconRestart = ({ size, ...p }: P) => (
  <svg {...base(size, p)}><path d="M19.5 12A7.5 7.5 0 1 1 17 6.4" strokeWidth={2} /><path d="M18 2.8v4.4h-4.4" strokeWidth={2} /></svg>
);
export const IconHint = ({ size, ...p }: P) => (
  <svg {...base(size, p)}>
    <path d="M9 17.5h6M10 20.5h4M12 3.5a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3.5z" />
  </svg>
);
export const IconShuffle = ({ size, ...p }: P) => (
  <svg {...base(size, p)}>
    <path d="M3.5 7h3.2c2 0 3.3 1 4.4 2.7l1.8 2.6c1.1 1.7 2.4 2.7 4.4 2.7h3.2" /><path d="M3.5 17h3.2c1.5 0 2.6-.6 3.5-1.6M14 8.6c.9-1 2-1.6 3.5-1.6h3" />
    <path d="m18 4.5 2.5 2.5-2.5 2.5M18 12.5l2.5 2.5-2.5 2.5" />
  </svg>
);
export const IconSound = ({ size, ...p }: P) => (
  <svg {...base(size, p)}>
    <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor" strokeWidth={1.4} /><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />
  </svg>
);
export const IconMute = ({ size, ...p }: P) => (
  <svg {...base(size, p)}>
    <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor" strokeWidth={1.4} /><path d="m16 9.5 5 5M21 9.5l-5 5" />
  </svg>
);
export const IconSettings = ({ size, ...p }: P) => (
  <svg {...base(size, p)}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
  </svg>
);
export const IconCheck = ({ size, ...p }: P) => (
  <svg {...base(size, p)}><path d="m5 12.5 4.5 4.5L19 7.5" strokeWidth={2.4} /></svg>
);
export const IconLeaf = ({ size, ...p }: P) => (
  <svg {...base(size, p)}><path d="M5 19c0-8 5-13.5 14-14 .4 9-5 14-12 14" /><path d="M5 19c3-4 6-6.5 9-8" /></svg>
);
export const IconMusic = ({ size, ...p }: P) => (
  <svg {...base(size, p)}><path d="M9 17.5V6l10-2v11.5" /><circle cx="6.5" cy="17.5" r="2.5" /><circle cx="16.5" cy="15.5" r="2.5" /></svg>
);
export const IconVibrate = ({ size, ...p }: P) => (
  <svg {...base(size, p)}><rect x="8" y="4" width="8" height="16" rx="2" /><path d="M4.5 9v6M19.5 9v6M2 10.5v3M22 10.5v3" /></svg>
);
export const IconSearch = ({ size, ...p }: P) => (
  <svg {...base(size, p)}><circle cx="10.5" cy="10.5" r="6" /><path d="m15 15 5 5" strokeWidth={2.2} /></svg>
);
export const IconSparkle = ({ size, ...p }: P) => (
  <svg {...base(size, p)}><path d="M12 3c.6 4.4 2.6 6.4 7 7-4.4.6-6.4 2.6-7 7-.6-4.4-2.6-6.4-7-7 4.4-.6 6.4-2.6 7-7z" fill="currentColor" strokeWidth={1} /></svg>
);
export const IconClock = ({ size, ...p }: P) => (
  <svg {...base(size, p)}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>
);
export const IconZoomIn = ({ size, ...p }: P) => (
  <svg {...base(size, p)}><circle cx="10.5" cy="10.5" r="6" /><path d="m15 15 5 5M8 10.5h5M10.5 8v5" /></svg>
);
export const IconZoomOut = ({ size, ...p }: P) => (
  <svg {...base(size, p)}><circle cx="10.5" cy="10.5" r="6" /><path d="m15 15 5 5M8 10.5h5" /></svg>
);
export const IconSwap = ({ size, ...p }: P) => (
  <svg {...base(size, p)}><path d="M7 4 3.5 7.5 7 11M3.5 7.5h13M17 13l3.5 3.5L17 20M20.5 16.5h-13" /></svg>
);

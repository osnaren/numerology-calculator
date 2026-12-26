import { ImageResponse } from 'next/og';

/** The Naazhi mark as a PNG at any size, on the night background. */
export function iconImage(size: number, { padding = 0.14 }: { padding?: number } = {}) {
  const inner = Math.round(size * (1 - padding * 2));
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'radial-gradient(circle at 50% 40%, #1d1a4d 0%, #05060f 75%)',
      }}
    >
      <svg width={inner} height={inner} viewBox="0 0 48 48" fill="none">
        <circle cx="24" cy="24" r="21.5" stroke="#e8c27a" strokeWidth="1.2" opacity="0.55" />
        <circle cx="24" cy="24" r="15" stroke="#e8c27a" strokeWidth="1.4" />
        <path
          d="M13.5 28.5a11 11 0 0 0 21 0"
          stroke="#e8c27a"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M24 17.5c2.2 2.7 3.3 4.6 3.3 6a3.3 3.3 0 1 1-6.6 0c0-1.4 1.1-3.3 3.3-6Z"
          fill="#ffe2a3"
        />
        <circle cx="24" cy="2.5" r="1.3" fill="#e8c27a" />
        <circle cx="45.5" cy="24" r="1.3" fill="#e8c27a" />
        <circle cx="24" cy="45.5" r="1.3" fill="#e8c27a" />
        <circle cx="2.5" cy="24" r="1.3" fill="#e8c27a" />
      </svg>
    </div>,
    { width: size, height: size },
  );
}

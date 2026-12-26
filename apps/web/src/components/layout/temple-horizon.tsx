const VIMANA_TIERS = [
  { y: 236, height: 27, top: 304, bottom: 344 },
  { y: 212, height: 24, top: 274, bottom: 312 },
  { y: 190, height: 22, top: 244, bottom: 280 },
  { y: 170, height: 20, top: 216, bottom: 250 },
  { y: 151, height: 19, top: 188, bottom: 222 },
  { y: 134, height: 18, top: 162, bottom: 194 },
  { y: 118, height: 17, top: 138, bottom: 168 },
  { y: 104, height: 15, top: 116, bottom: 144 },
  { y: 91, height: 14, top: 96, bottom: 122 },
] as const;

const GOPURAM_TIERS = [
  { y: -166, height: 24, top: 88, bottom: 118 },
  { y: -142, height: 23, top: 112, bottom: 142 },
  { y: -119, height: 22, top: 136, bottom: 166 },
  { y: -97, height: 22, top: 160, bottom: 188 },
  { y: -76, height: 21, top: 182, bottom: 210 },
  { y: -55, height: 21, top: 202, bottom: 232 },
  { y: -34, height: 24, top: 226, bottom: 256 },
] as const;

function TempleTier({
  tier,
  index,
  dark = false,
}: {
  tier: (typeof VIMANA_TIERS)[number] | (typeof GOPURAM_TIERS)[number];
  index: number;
  dark?: boolean;
}) {
  const ornamentCount = Math.max(3, Math.floor(tier.top / 42));
  const ornamentGap = tier.top / ornamentCount;

  return (
    <g>
      <path
        d={`M${-tier.bottom / 2} ${tier.y + tier.height}
          L${tier.bottom / 2} ${tier.y + tier.height}
          L${tier.top / 2} ${tier.y}
          L${-tier.top / 2} ${tier.y} Z`}
        fill={dark ? 'url(#templeStoneFar)' : index % 2 ? 'url(#templeStone)' : '#1b140d'}
        stroke="url(#templeBrass)"
        strokeWidth="1.15"
      />
      {Array.from({ length: ornamentCount }, (_, ornament) => {
        const x = -tier.top / 2 + ornamentGap * (ornament + 0.5);
        const radius = Math.min(6.5, ornamentGap * 0.24);
        return (
          <path
            key={ornament}
            d={`M${x - radius} ${tier.y + tier.height - 7}
              v${-radius * 0.45}
              C${x - radius} ${tier.y + 3}, ${x + radius} ${tier.y + 3}, ${x + radius} ${
                tier.y + tier.height - radius
              }
              v${radius * 0.25}`}
            fill="#080706"
            stroke="#d8aa57"
            strokeOpacity="0.5"
            strokeWidth="0.8"
          />
        );
      })}
      <path
        d={`M${-tier.bottom / 2 + 8} ${tier.y + tier.height - 1} H${tier.bottom / 2 - 8}`}
        stroke="#f1ca74"
        strokeOpacity="0.24"
      />
    </g>
  );
}

function Gopuram({ x, scale, opacity }: { x: number; scale: number; opacity: number }) {
  return (
    <g transform={`translate(${x} 320) scale(${scale})`} opacity={opacity}>
      <path
        d="M-146 0 L146 0 L136 -10 L118 -10 L118 -30 L-118 -30 L-118 -10 L-136 -10 Z"
        fill="url(#templeStoneFar)"
        stroke="url(#templeBrass)"
        strokeOpacity="0.55"
      />
      {GOPURAM_TIERS.map((tier, index) => (
        <TempleTier key={tier.y} tier={tier} index={index} dark />
      ))}
      <path
        d="M-108 -30 V-2 M-72 -30 V-2 M-36 -30 V-2 M36 -30 V-2 M72 -30 V-2 M108 -30 V-2"
        stroke="#d8aa57"
        strokeOpacity="0.34"
      />
      <path
        d="M-40 -10 V-35 Q0 -67 40 -35 V-10"
        fill="#070605"
        stroke="#d8aa57"
        strokeOpacity="0.42"
      />
      <path
        d="M-22 -170 H22 L16 -188 H-16 Z M-7 -188 H7 L5 -205 H-5 Z"
        fill="url(#templeBrass)"
        stroke="#f2d58d"
        strokeOpacity="0.55"
      />
      <circle cy="-210" r="3.5" fill="#f7d995" />
    </g>
  );
}

function Vimana() {
  return (
    <g transform="translate(800 0)">
      <path
        d="M-280 318 H280 L260 298 H-260 Z M-226 296 H226 L210 276 H-210 Z"
        fill="#100c09"
        stroke="url(#templeBrass)"
        strokeOpacity="0.62"
        strokeWidth="1.25"
      />
      <path
        d="M-188 276 H188 V252 H-188 Z"
        fill="url(#templeStone)"
        stroke="url(#templeBrass)"
        strokeOpacity="0.68"
      />
      <path
        d="M-204 252 H204 L190 236 H-190 Z"
        fill="#1e160f"
        stroke="url(#templeBrass)"
        strokeOpacity="0.72"
      />
      <path
        d="M-156 274 V286 M-104 274 V286 M-52 274 V286 M52 274 V286 M104 274 V286 M156 274 V286"
        stroke="#f0c76b"
        strokeOpacity="0.35"
      />
      <path
        d="M-39 297 V273 Q0 235 39 273 V297"
        fill="#050403"
        stroke="#c99642"
        strokeOpacity="0.72"
        strokeWidth="1.5"
      />
      <path d="M0 252 V296" stroke="#edc46e" strokeOpacity="0.18" />

      {VIMANA_TIERS.map((tier, index) => (
        <TempleTier key={tier.y} tier={tier} index={index} />
      ))}

      <path
        d="M-58 91 H58 L43 70 H-43 Z M-37 70 H37 L26 54 H-26 Z M-20 54 H20 L14 39 H-14 Z"
        fill="url(#templeStone)"
        stroke="url(#templeBrass)"
        strokeOpacity="0.78"
      />
      <path
        d="M-13 39 H13 L9 20 H-9 Z M-4 20 H4 L2 8 H-2 Z"
        fill="url(#templeBrass)"
        stroke="#ffe3a6"
        strokeOpacity="0.65"
      />
      <circle cy="5.5" r="3.2" fill="#fff1c8" />
      <circle cy="5.5" r="12" fill="#edc46e" opacity="0.18" filter="url(#templeFinialGlow)" />
    </g>
  );
}

export function TempleHorizon() {
  return (
    <svg
      viewBox="0 0 1600 360"
      preserveAspectRatio="xMidYMax slice"
      fill="none"
      aria-hidden
      className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-[15rem] w-full sm:h-[19rem] lg:h-[22rem]"
    >
      <defs>
        <radialGradient id="templeHorizonGlow" cx="0" cy="0.15" r="0.78">
          <stop offset="0%" stopColor="#edc46e" stopOpacity="0.24" />
          <stop offset="46%" stopColor="#c99642" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#060504" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="templeStone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#342516" />
          <stop offset="52%" stopColor="#18110c" />
          <stop offset="100%" stopColor="#0b0907" />
        </linearGradient>
        <linearGradient id="templeStoneFar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#241a12" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#0a0807" stopOpacity="0.92" />
        </linearGradient>
        <linearGradient id="templeBrass" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#6d421b" />
          <stop offset="48%" stopColor="#d9ad5a" />
          <stop offset="100%" stopColor="#6d421b" />
        </linearGradient>
        <linearGradient id="templeRiver" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#16110c" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#050403" />
        </linearGradient>
        <linearGradient id="templeReflection" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c99642" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#c99642" stopOpacity="0" />
        </linearGradient>
        <filter id="templeFinialGlow" x="-300%" y="-300%" width="700%" height="700%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>

      <rect width="1600" height="360" fill="url(#templeHorizonGlow)" />
      <ellipse cx="800" cy="183" rx="430" ry="190" fill="#d9ad5a" opacity="0.035" />

      <path
        d="M0 294 C170 270 270 289 420 270 C600 245 720 280 860 257 C1030 230 1190 279 1340 258 C1450 243 1525 264 1600 250 V360 H0 Z"
        fill="#090706"
        opacity="0.74"
      />
      <Gopuram x={220} scale={0.76} opacity={0.52} />
      <Gopuram x={1385} scale={0.7} opacity={0.46} />

      <g opacity="0.7">
        <path
          d="M300 318 V278 H510 V260 H300 V244 H330 L345 220 H496 L512 244 H542 V318 Z"
          fill="url(#templeStoneFar)"
          stroke="url(#templeBrass)"
          strokeOpacity="0.4"
        />
        <path
          d="M1058 318 V278 H1280 V244 H1250 L1236 220 H1085 L1070 244 H1038 V260 H1058 Z"
          fill="url(#templeStoneFar)"
          stroke="url(#templeBrass)"
          strokeOpacity="0.4"
        />
        {[330, 372, 414, 456, 498].map((x) => (
          <g key={x}>
            <path d={`M${x} 286 V316`} stroke="#d8aa57" strokeOpacity="0.32" strokeWidth="3" />
            <path
              d={`M${x - 7} 286 Q${x} 276 ${x + 7} 286 M${x - 9} 316 H${x + 9}`}
              stroke="#d8aa57"
              strokeOpacity="0.3"
            />
          </g>
        ))}
        {[1102, 1144, 1186, 1228, 1270].map((x) => (
          <g key={x}>
            <path d={`M${x} 286 V316`} stroke="#d8aa57" strokeOpacity="0.3" strokeWidth="3" />
            <path
              d={`M${x - 7} 286 Q${x} 276 ${x + 7} 286 M${x - 9} 316 H${x + 9}`}
              stroke="#d8aa57"
              strokeOpacity="0.28"
            />
          </g>
        ))}
      </g>

      <Vimana />

      <path d="M0 318 H1600 V360 H0 Z" fill="url(#templeRiver)" />
      <path d="M620 320 H980 L920 360 H680 Z" fill="url(#templeReflection)" opacity="0.7" />
      <g className="sanctum-motion sanctum-river-glint" stroke="#edc46e" strokeLinecap="round">
        <path d="M86 327 H252 M304 327 H438 M1110 327 H1246 M1314 327 H1532" opacity="0.25" />
        <path d="M220 337 H458 M530 337 H690 M886 337 H1044 M1180 337 H1408" opacity="0.17" />
        <path
          d="M54 350 H170 M278 350 H414 M476 350 H612 M984 350 H1120 M1238 350 H1518"
          opacity="0.22"
        />
      </g>
      <path d="M0 317 H1600 M0 359.5 H1600" stroke="#c99642" strokeOpacity="0.22" strokeWidth="1" />
    </svg>
  );
}

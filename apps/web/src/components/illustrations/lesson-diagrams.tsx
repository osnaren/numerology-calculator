import { OlaiSurface } from '@naazhi/ui';

export interface LessonDiagramProps {
  slug: string;
  locale: 'en' | 'ta';
}

/**
 * Bespoke ezhuthani stylus-etched SVG diagrams rendered inside Panai Olai frames for /learn/[slug].
 * Turns text-only lessons into memorable visual teaching sheets.
 */
export function LessonDiagram({ slug, locale }: LessonDiagramProps) {
  const isTa = locale === 'ta';

  if (slug === 'graha-friendships') {
    return (
      <OlaiSurface
        sattam
        epigraph={
          isTa
            ? 'இரு கிரக அணிகள் · நட்பு (மைத்ரி) · சமம் · பகை'
            : 'Two Classical Solar & Analytical Circles · Natpu · Samam · Pagai'
        }
      >
        <svg
          viewBox="0 0 560 190"
          fill="none"
          className="mx-auto h-auto w-full max-w-xl text-olai-ink"
        >
          {/* Solar-Philosophical Circle */}
          <circle
            cx="170"
            cy="96"
            r="66"
            stroke="var(--nz-kungumam)"
            strokeOpacity="0.6"
            strokeWidth="1.4"
          />
          <text
            x="170"
            y="64"
            textAnchor="middle"
            fontSize="11"
            fill="var(--nz-kungumam)"
            fontWeight="600"
          >
            {isTa ? 'சூரிய அணி' : 'Solar Circle'}
          </text>
          <text x="170" y="92" textAnchor="middle" fontSize="11" fill="currentColor">
            {isTa ? 'சூரியன் · சந்திரன்' : 'Surya · Chandra'}
          </text>
          <text x="170" y="112" textAnchor="middle" fontSize="11" fill="currentColor">
            {isTa ? 'செவ்வாய் · குரு' : 'Sevvai · Guru'}
          </text>

          {/* Bridge */}
          <line
            x1="238"
            y1="96"
            x2="322"
            y2="96"
            stroke="var(--nz-gold)"
            strokeWidth="1.4"
            strokeDasharray="4 4"
          />
          <circle
            cx="280"
            cy="96"
            r="22"
            fill="#f8f2e4"
            stroke="var(--nz-gold)"
            strokeWidth="1.3"
          />
          <text x="280" y="100" textAnchor="middle" fontSize="10" fill="currentColor">
            {isTa ? 'சமம்' : 'Samam'}
          </text>

          {/* Analytical-Craft Circle */}
          <circle
            cx="390"
            cy="96"
            r="66"
            stroke="var(--nz-patina)"
            strokeOpacity="0.65"
            strokeWidth="1.4"
          />
          <text
            x="390"
            y="64"
            textAnchor="middle"
            fontSize="11"
            fill="var(--nz-patina)"
            fontWeight="600"
          >
            {isTa ? 'கலை–ஒழுக்க அணி' : 'Craft Circle'}
          </text>
          <text x="390" y="92" textAnchor="middle" fontSize="11" fill="currentColor">
            {isTa ? 'சனி · சுக்கிரன்' : 'Sani · Sukran'}
          </text>
          <text x="390" y="112" textAnchor="middle" fontSize="11" fill="currentColor">
            {isTa ? 'புதன்' : 'Budhan'}
          </text>
        </svg>
      </OlaiSurface>
    );
  }

  if (slug === 'varga-divisional-charts') {
    return (
      <OlaiSurface
        sattam
        epigraph={
          isTa
            ? 'ராசி (30°) → திரேக்காணம் (10°) → நவாம்சம் (3°20′)'
            : 'Harmonic Division · Rasi D-1 (30°) → Drekkana D-3 (10°) → Navamsam D-9 (3°20′)'
        }
      >
        <svg
          viewBox="0 0 560 170"
          fill="none"
          className="mx-auto h-auto w-full max-w-xl text-olai-ink"
        >
          <text x="48" y="34" fontSize="10" fill="var(--nz-olai-soft)" className="font-mono">
            D-1 · 30°
          </text>
          <rect
            x="48"
            y="42"
            width="464"
            height="22"
            stroke="currentColor"
            strokeOpacity="0.7"
            fill="var(--nz-gold)"
            fillOpacity="0.14"
          />

          <text x="48" y="88" fontSize="10" fill="var(--nz-olai-soft)" className="font-mono">
            D-3 · 10° × 3
          </text>
          {[0, 1, 2].map((i) => (
            <rect
              key={i}
              x={48 + i * 154.67}
              y="96"
              width="154.67"
              height="18"
              stroke="currentColor"
              strokeOpacity="0.65"
              fill={i === 1 ? 'var(--nz-patina)' : 'none'}
              fillOpacity="0.2"
            />
          ))}

          <text x="48" y="138" fontSize="10" fill="var(--nz-kungumam)" className="font-mono">
            D-9 NAVAMSAM · 3°20′ × 9
          </text>
          {Array.from({ length: 9 }, (_, i) => (
            <rect
              key={i}
              x={48 + i * 51.55}
              y="144"
              width="51.55"
              height="18"
              stroke="var(--nz-kungumam)"
              strokeOpacity="0.75"
              fill={i === 4 ? 'var(--nz-kungumam)' : 'none'}
              fillOpacity="0.25"
            />
          ))}
        </svg>
      </OlaiSurface>
    );
  }

  if (slug === 'sixty-tamil-years-and-seasons') {
    return (
      <OlaiSurface
        sattam
        epigraph={
          isTa
            ? 'குரு 5 சுற்று × 12 ஆண்டு = சனி 2 சுற்று × 30 ஆண்டு = 60 தமிழ் ஆண்டுகள்'
            : '5 Guru Orbits (12y) = 2 Sani Orbits (30y) = One 60-Year Tamil Samvatsara Wheel'
        }
      >
        <svg
          viewBox="0 0 560 190"
          fill="none"
          className="mx-auto h-auto w-full max-w-xl text-olai-ink"
        >
          <g transform="translate(280, 96)">
            <circle r="76" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.2" />
            <circle r="52" stroke="var(--nz-gold)" strokeWidth="1.2" strokeDasharray="4 4" />
            {Array.from({ length: 6 }, (_, i) => {
              const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
              const x1 = (Math.cos(a) * 52).toFixed(2);
              const y1 = (Math.sin(a) * 52).toFixed(2);
              const x2 = (Math.cos(a) * 76).toFixed(2);
              const y2 = (Math.sin(a) * 76).toFixed(2);
              return (
                <line
                  key={i}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="currentColor"
                  strokeOpacity="0.6"
                />
              );
            })}
            <text
              y="-4"
              textAnchor="middle"
              fontSize="24"
              fill="var(--nz-kungumam)"
              className="font-display"
            >
              60
            </text>
            <text y="14" textAnchor="middle" fontSize="10" fill="currentColor">
              {isTa ? 'ஆண்டுகள் · 6 பருவம்' : 'Years · 6 Seasons'}
            </text>
          </g>
        </svg>
      </OlaiSurface>
    );
  }

  if (slug === 'thirumana-porutham') {
    return (
      <OlaiSurface
        sattam
        epigraph={
          isTa
            ? 'தசப் பொருத்தம் · 10 நுட்பமான இணக்கக் கோணங்கள்'
            : 'Dasa Porutham · Two Lunar Mansions Viewed Through Ten Cultural Lenses'
        }
      >
        <svg
          viewBox="0 0 560 175"
          fill="none"
          className="mx-auto h-auto w-full max-w-xl text-olai-ink"
        >
          <circle
            cx="215"
            cy="88"
            r="58"
            stroke="var(--nz-kungumam)"
            strokeOpacity="0.65"
            strokeWidth="1.4"
          />
          <circle
            cx="345"
            cy="88"
            r="58"
            stroke="var(--nz-patina)"
            strokeOpacity="0.65"
            strokeWidth="1.4"
          />
          <text x="190" y="92" textAnchor="middle" fontSize="11" fill="currentColor">
            {isTa ? 'நட்சத்திரம் ௧' : 'Star I'}
          </text>
          <text x="370" y="92" textAnchor="middle" fontSize="11" fill="currentColor">
            {isTa ? 'நட்சத்திரம் ௨' : 'Star II'}
          </text>
          <text
            x="280"
            y="84"
            textAnchor="middle"
            fontSize="18"
            fill="var(--nz-kungumam)"
            className="font-display"
          >
            10
          </text>
          <text x="280" y="102" textAnchor="middle" fontSize="9.5" fill="currentColor">
            {isTa ? 'பொருத்தம்' : 'Poruthams'}
          </text>
        </svg>
      </OlaiSurface>
    );
  }

  if (slug === 'rasi-and-nakshatra') {
    return (
      <OlaiSurface
        sattam
        epigraph={
          isTa
            ? '360° வான வட்டம் · 12 ராசிகள் × 30° · 27 நட்சத்திரங்கள் × 13°20′'
            : '360° Sidereal Ecliptic · 12 Rasis (30°) · 27 Nakshatras (13°20′)'
        }
      >
        <svg
          viewBox="0 0 560 210"
          fill="none"
          className="mx-auto h-auto w-full max-w-xl text-olai-ink"
        >
          {/* Left: 360° sky wheel */}
          <g transform="translate(115, 105)">
            <circle r="76" stroke="currentColor" strokeOpacity="0.65" strokeWidth="1.2" />
            <circle
              r="54"
              stroke="currentColor"
              strokeOpacity="0.35"
              strokeWidth="0.9"
              strokeDasharray="3 3"
            />
            {Array.from({ length: 12 }, (_, i) => {
              const a = (i / 12) * Math.PI * 2;
              return (
                <line
                  key={i}
                  x1={Math.cos(a) * 54}
                  y1={Math.sin(a) * 54}
                  x2={Math.cos(a) * 76}
                  y2={Math.sin(a) * 76}
                  stroke="currentColor"
                  strokeOpacity="0.55"
                />
              );
            })}
            <circle
              r="10"
              fill="var(--nz-kungumam)"
              fillOpacity="0.2"
              stroke="var(--nz-kungumam)"
            />
            <text y="4" textAnchor="middle" fontSize="10" fill="currentColor" className="font-mono">
              360°
            </text>
          </g>

          {/* Fold arrow */}
          <g stroke="var(--nz-kungumam)" strokeWidth="1.4" strokeLinecap="round">
            <line x1="226" y1="105" x2="314" y2="105" strokeDasharray="4 4" />
            <path d="M306 99 L316 105 L306 111" fill="none" />
          </g>
          <text x="270" y="92" textAnchor="middle" fontSize="10" fill="var(--nz-olai-soft)">
            {isTa ? 'கட்டமாக மடிகிறது' : 'Folds flat'}
          </text>

          {/* Right: 12-box South Indian square */}
          <g
            transform="translate(348, 30)"
            stroke="currentColor"
            strokeOpacity="0.72"
            strokeWidth="1.1"
          >
            <rect width="150" height="150" fill="none" />
            <line x1="37.5" y1="0" x2="37.5" y2="150" />
            <line x1="112.5" y1="0" x2="112.5" y2="150" />
            <line x1="0" y1="37.5" x2="150" y2="37.5" />
            <line x1="0" y1="112.5" x2="150" y2="112.5" />
            <line x1="75" y1="0" x2="75" y2="37.5" />
            <line x1="75" y1="112.5" x2="75" y2="150" />
            <line x1="0" y1="75" x2="37.5" y2="75" />
            <line x1="112.5" y1="75" x2="150" y2="75" />
            <text x="75" y="79" textAnchor="middle" fontSize="11" stroke="none" fill="currentColor">
              {isTa ? 'ராசி கட்டம்' : '12 Houses'}
            </text>
          </g>
        </svg>
      </OlaiSurface>
    );
  }

  if (slug === 'nine-grahas') {
    return (
      <OlaiSurface
        sattam
        epigraph={
          isTa
            ? 'ஆகம நவகிரக மண்டலம் · நடுவில் சூரியன்'
            : 'Agama 3×3 Navagraha Shrine Plan · Surya at Centre'
        }
      >
        <svg
          viewBox="0 0 420 190"
          fill="none"
          className="mx-auto h-auto w-full max-w-md text-olai-ink"
        >
          <g
            transform="translate(120, 15)"
            stroke="currentColor"
            strokeOpacity="0.65"
            strokeWidth="1.1"
          >
            <rect width="180" height="160" />
            <line x1="60" y1="0" x2="60" y2="160" />
            <line x1="120" y1="0" x2="120" y2="160" />
            <line x1="0" y1="53.3" x2="180" y2="53.3" />
            <line x1="0" y1="106.6" x2="180" y2="106.6" />
            <rect
              x="64"
              y="57"
              width="52"
              height="46"
              fill="var(--nz-kungumam)"
              fillOpacity="0.14"
              stroke="var(--nz-kungumam)"
            />
          </g>
          {[
            [150, 46, isTa ? 'ராகு' : 'Rahu'],
            [210, 46, isTa ? 'சுக்கிரன்' : 'Sukra'],
            [270, 46, isTa ? 'கேது' : 'Kethu'],
            [150, 99, isTa ? 'குரு' : 'Guru'],
            [210, 99, isTa ? 'சூரியன்' : 'Surya'],
            [270, 99, isTa ? 'சந்திரன்' : 'Chandra'],
            [150, 152, isTa ? 'சனி' : 'Sani'],
            [210, 152, isTa ? 'புதன்' : 'Budha'],
            [270, 152, isTa ? 'செவ்வாய்' : 'Sevvai'],
          ].map(([x, y, label]) => (
            <text
              key={String(label)}
              x={Number(x)}
              y={Number(y)}
              textAnchor="middle"
              fontSize="11"
              fill="currentColor"
            >
              {label}
            </text>
          ))}
        </svg>
      </OlaiSurface>
    );
  }

  // Default diagram: Copper Naazhi Vattil (Water Clock) + 60-Naazhigai Day
  return (
    <OlaiSurface
      sattam
      epigraph={
        isTa
          ? 'நாழி வட்டில் · 1 நாழிகை = 24 நிமிடம் · 60 நாழிகை = 1 நாள்'
          : 'Naazhi Vattil Water Clock · 1 Naazhigai = 24 min · 60 = 1 Tamil Day'
      }
    >
      <svg
        viewBox="0 0 520 185"
        fill="none"
        className="mx-auto h-auto w-full max-w-lg text-olai-ink"
      >
        {/* Water vessel */}
        <path
          d="M55 62 L55 148 Q55 162 72 162 L232 162 Q248 162 248 148 L248 62"
          stroke="currentColor"
          strokeOpacity="0.6"
          strokeWidth="1.3"
        />
        {/* Water surface */}
        <path d="M60 94 Q105 88 152 94 T244 94" stroke="var(--nz-patina)" strokeWidth="1.4" />
        {/* Perforated copper bowl floating & filling */}
        <path
          d="M104 74 Q108 124 152 126 Q196 124 200 74 Z"
          stroke="var(--nz-kungumam)"
          strokeWidth="1.6"
          fill="var(--nz-gold)"
          fillOpacity="0.22"
        />
        <circle cx="152" cy="126" r="2.5" fill="var(--nz-kungumam)" />
        {/* Rising water drops through pinhole */}
        <circle cx="152" cy="116" r="1.8" fill="var(--nz-patina)" />
        <circle cx="152" cy="106" r="1.5" fill="var(--nz-patina)" />
        <text x="152" y="48" textAnchor="middle" fontSize="11" fill="currentColor">
          {isTa ? 'செம்பு நாழி வட்டில்' : 'Perforated Copper Bowl'}
        </text>
        {/* 60-step day ring on right */}
        <g transform="translate(390, 96)">
          <circle r="62" stroke="currentColor" strokeOpacity="0.65" strokeWidth="1.2" />
          <circle r="44" stroke="currentColor" strokeOpacity="0.3" strokeWidth="0.9" />
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2;
            return (
              <line
                key={i}
                x1={Math.cos(a) * 52}
                y1={Math.sin(a) * 52}
                x2={Math.cos(a) * 62}
                y2={Math.sin(a) * 62}
                stroke="currentColor"
                strokeOpacity="0.7"
              />
            );
          })}
          <text
            y="-4"
            textAnchor="middle"
            fontSize="18"
            fill="var(--nz-kungumam)"
            className="font-display"
          >
            60
          </text>
          <text y="14" textAnchor="middle" fontSize="9.5" fill="currentColor">
            {isTa ? 'நாழிகை' : 'Naazhigai'}
          </text>
        </g>
      </svg>
    </OlaiSurface>
  );
}

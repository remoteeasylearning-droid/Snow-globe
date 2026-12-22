import { useId, useState } from 'react';
import { PredictionItem } from '../data/predictions';

interface PredictionArtworkProps {
  item: PredictionItem;
  /** 'hero' renders inside the snow globe; 'icon' renders inside the collection charm */
  variant?: 'hero' | 'icon';
  className?: string;
}

/**
 * Renders each prediction's colorful 3D-styled fairytale illustration:
 * - Generated Pixar-style 3D artwork (with feathered radial edge mask & fallback) for featured characters
 * - Multi-layered 3D-shaded glossy SVG illustrations for the 10 magical winter objects
 */
export function PredictionArtwork({
  item,
  variant = 'hero',
  className = '',
}: PredictionArtworkProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');

  if (item.imageUrl && !imgFailed) {
    return (
      <div
        className={`relative flex items-center justify-center select-none ${
          variant === 'hero' ? 'w-full h-full' : 'w-full h-full rounded-full overflow-hidden'
        } ${className}`}
      >
        <img
          src={item.imageUrl}
          alt={item.title}
          referrerPolicy="no-referrer"
          draggable={false}
          onError={() => setImgFailed(true)}
          className={
            variant === 'hero'
              ? 'w-full h-full object-cover rounded-full globe-figure-mask drop-shadow-[0_12px_24px_rgba(30,45,75,0.22)]'
              : 'w-full h-full object-cover scale-[1.08]'
          }
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex items-center justify-center select-none ${className}`}
      aria-label={item.title}
    >
      <FairytaleObjectSvg artworkKey={item.artworkKey} uid={uid} variant={variant} />
    </div>
  );
}

interface FairytaleObjectSvgProps {
  artworkKey: PredictionItem['artworkKey'];
  uid: string;
  variant: 'hero' | 'icon';
}

function FairytaleObjectSvg({ artworkKey, uid, variant }: FairytaleObjectSvgProps) {
  const isHero = variant === 'hero';
  const sizeClass = isHero
    ? 'w-[78%] h-[78%] drop-shadow-[0_16px_26px_rgba(45,62,108,0.22)]'
    : 'w-[84%] h-[84%] drop-shadow-[0_2px_4px_rgba(45,62,108,0.18)]';

  switch (artworkKey) {
    case 'snowflake':
      return (
        <svg viewBox="0 0 200 200" className={sizeClass} role="img" aria-label="Сніжинка">
          <defs>
            <radialGradient id={`${uid}-sf-glow`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="52%" stopColor="#bfe4ff" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#c9bcee" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`${uid}-sf-ice`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="35%" stopColor="#d8f0ff" />
              <stop offset="72%" stopColor="#92c9f2" />
              <stop offset="100%" stopColor="#b8aee8" />
            </linearGradient>
            <linearGradient id={`${uid}-sf-edge`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#eef8ff" />
              <stop offset="100%" stopColor="#6ea8d9" />
            </linearGradient>
          </defs>
          <circle cx="100" cy="100" r="88" fill={`url(#${uid}-sf-glow)`} />
          <g stroke={`url(#${uid}-sf-edge)`} strokeWidth="2.5" strokeLinejoin="round">
            {[0, 60, 120, 180, 240, 300].map((angle) => (
              <g key={angle} transform={`rotate(${angle} 100 100)`}>
                <path
                  d="M100 100 L95 34 L100 20 L105 34 Z"
                  fill={`url(#${uid}-sf-ice)`}
                />
                <path
                  d="M100 56 L77 37 L74 44 L94 64 Z"
                  fill={`url(#${uid}-sf-ice)`}
                />
                <path
                  d="M100 56 L123 37 L126 44 L106 64 Z"
                  fill={`url(#${uid}-sf-ice)`}
                />
                <path
                  d="M100 76 L83 63 L81 69 L95 81 Z"
                  fill={`url(#${uid}-sf-ice)`}
                />
                <path
                  d="M100 76 L117 63 L119 69 L105 81 Z"
                  fill={`url(#${uid}-sf-ice)`}
                />
                <circle cx="100" cy="20" r="4.5" fill="#ffffff" stroke="#a6d1f2" strokeWidth="1.5" />
                <circle cx="74" cy="39" r="3" fill="#ffffff" stroke="#b8c9ee" strokeWidth="1.2" />
                <circle cx="126" cy="39" r="3" fill="#ffffff" stroke="#b8c9ee" strokeWidth="1.2" />
              </g>
            ))}
          </g>
          {/* Crystal faceted core */}
          <polygon
            points="100,72 124,86 124,114 100,128 76,114 76,86"
            fill={`url(#${uid}-sf-ice)`}
            stroke="#ffffff"
            strokeWidth="2.5"
          />
          <polygon
            points="100,82 115,91 115,109 100,118 85,109 85,91"
            fill="#ffffff"
            fillOpacity="0.88"
          />
          {/* Gold tiny sparkles */}
          <path d="M52 44 L54.5 51 L61 53.5 L54.5 56 L52 63 L49.5 56 L43 53.5 L49.5 51 Z" fill="#f3cb6c" />
          <path d="M150 134 L152 139 L157 141 L152 143 L150 148 L148 143 L143 141 L148 139 Z" fill="#f3cb6c" />
          <circle cx="152" cy="54" r="3" fill="#ffffff" />
          <circle cx="48" cy="144" r="3.5" fill="#f8e3a8" />
        </svg>
      );

    case 'book':
      return (
        <svg viewBox="0 0 200 200" className={sizeClass} role="img" aria-label="Чарівна книга">
          <defs>
            <radialGradient id={`${uid}-bk-glow`} cx="50%" cy="46%" r="50%">
              <stop offset="0%" stopColor="#fff3c7" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#dfd3fb" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`${uid}-bk-cover`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#8d78cc" />
              <stop offset="55%" stopColor="#6553a8" />
              <stop offset="100%" stopColor="#463780" />
            </linearGradient>
            <linearGradient id={`${uid}-bk-pageL`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#fffdf6" />
              <stop offset="82%" stopColor="#f5edd9" />
              <stop offset="100%" stopColor="#d8cab2" />
            </linearGradient>
            <linearGradient id={`${uid}-bk-pageR`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#d6c7b0" />
              <stop offset="18%" stopColor="#f7efdd" />
              <stop offset="100%" stopColor="#fffdf7" />
            </linearGradient>
            <linearGradient id={`${uid}-bk-gold`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffe599" />
              <stop offset="50%" stopColor="#e1b146" />
              <stop offset="100%" stopColor="#b88424" />
            </linearGradient>
          </defs>
          <circle cx="100" cy="94" r="88" fill={`url(#${uid}-bk-glow)`} />
          {/* Back shadow */}
          <ellipse cx="100" cy="156" rx="64" ry="11" fill="#5e658f" fillOpacity="0.22" />
          {/* Leather cover */}
          <path
            d="M24 128 C55 118 82 126 100 138 C118 126 145 118 176 128 L170 144 C142 135 117 142 100 153 C83 142 58 135 30 144 Z"
            fill={`url(#${uid}-bk-cover)`}
            stroke={`url(#${uid}-bk-gold)`}
            strokeWidth="2.5"
          />
          {/* Thick gilded page stack */}
          <path d="M30 124 C58 115 84 122 100 133 C116 122 142 115 170 124 L173 130 C144 121 117 128 100 140 C83 128 56 121 27 130 Z" fill="#f0d589" />
          {/* Open pages */}
          <path
            d="M100 133 C82 117 55 111 28 118 L34 78 C60 72 83 78 100 94 Z"
            fill={`url(#${uid}-bk-pageL)`}
            stroke="#e3d5ba"
            strokeWidth="1.5"
          />
          <path
            d="M100 133 C118 117 145 111 172 118 L166 78 C140 72 117 78 100 94 Z"
            fill={`url(#${uid}-bk-pageR)`}
            stroke="#e3d5ba"
            strokeWidth="1.5"
          />
          {/* Decorative script lines */}
          <g stroke="#b9a6cc" strokeWidth="2" strokeLinecap="round" opacity="0.65">
            <path d="M46 92 C60 89 74 91 86 98" fill="none" />
            <path d="M44 102 C58 99 73 101 86 108" fill="none" />
            <path d="M42 112 C56 109 70 111 82 117" fill="none" />
            <path d="M114 98 C126 91 140 89 154 92" fill="none" />
            <path d="M114 108 C127 101 142 99 156 102" fill="none" />
            <path d="M118 117 C130 111 144 109 158 112" fill="none" />
          </g>
          {/* Golden ribbon bookmark */}
          <path d="M100 132 L96 164 L102 158 L108 166 L104 132 Z" fill={`url(#${uid}-bk-gold)`} />
          {/* Magic swirl rising from pages */}
          <path
            d="M100 92 C92 74 114 66 108 46"
            fill="none"
            stroke="#f5cb66"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.82"
          />
          <path d="M102 36 L106 48 L118 52 L106 56 L102 68 L98 56 L86 52 L98 48 Z" fill="#ffe18c" stroke="#d9a130" strokeWidth="1.2" />
          <path d="M68 52 L70.5 59 L77.5 61.5 L70.5 64 L68 71 L65.5 64 L58.5 61.5 L65.5 59 Z" fill="#c7b8f5" />
          <path d="M134 50 L136 55.5 L141.5 57.5 L136 59.5 L134 65 L132 59.5 L126.5 57.5 L132 55.5 Z" fill="#a8d8fa" />
          <circle cx="84" cy="40" r="3" fill="#ffffff" />
          <circle cx="122" cy="36" r="2.8" fill="#ffe69e" />
        </svg>
      );

    case 'wand':
      return (
        <svg viewBox="0 0 200 200" className={sizeClass} role="img" aria-label="Чарівна паличка">
          <defs>
            <radialGradient id={`${uid}-wd-glow`} cx="68%" cy="32%" r="48%">
              <stop offset="0%" stopColor="#fff6d1" stopOpacity="1" />
              <stop offset="45%" stopColor="#f9d87c" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#c9bcee" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`${uid}-wd-stick`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#8671cc" />
              <stop offset="45%" stopColor="#b9a9ed" />
              <stop offset="100%" stopColor="#584694" />
            </linearGradient>
            <linearGradient id={`${uid}-wd-gold`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fff1b8" />
              <stop offset="48%" stopColor="#e8b84b" />
              <stop offset="100%" stopColor="#b37e1e" />
            </linearGradient>
          </defs>
          <circle cx="130" cy="68" r="78" fill={`url(#${uid}-wd-glow)`} />
          {/* Magic stardust ribbon trail */}
          <path
            d="M128 68 C94 60 66 84 44 68 C32 60 32 42 46 38"
            fill="none"
            stroke="#f7d67e"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray="2 7"
            opacity="0.85"
          />
          <path
            d="M132 76 C158 106 146 138 118 148"
            fill="none"
            stroke="#c6b7f2"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeDasharray="2 7"
            opacity="0.78"
          />
          {/* Wand handle rotated diagonally */}
          <g transform="rotate(42 100 106)">
            <rect x="92" y="54" width="16" height="106" rx="8" fill={`url(#${uid}-wd-stick)`} />
            <rect x="95" y="56" width="4" height="98" rx="2" fill="#e9e2ff" opacity="0.55" />
            {/* Gold collar rings */}
            <rect x="90" y="58" width="20" height="8" rx="3" fill={`url(#${uid}-wd-gold)`} />
            <rect x="90" y="138" width="20" height="7" rx="3" fill={`url(#${uid}-wd-gold)`} />
            <circle cx="100" cy="158" r="6.5" fill={`url(#${uid}-wd-gold)`} />
          </g>
          {/* Star wand head */}
          <path
            d="M134 32 L143 54 L167 56 L148 71 L154 94 L134 81 L114 94 L120 71 L101 56 L125 54 Z"
            fill={`url(#${uid}-wd-gold)`}
            stroke="#fff7da"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M134 44 L139 56 L151 57 L142 65 L145 77 L134 70 L127 75 L129 64 L122 57 L130 56 Z"
            fill="#fff8dc"
            opacity="0.72"
          />
          {/* Floating sparkles */}
          <path d="M58 58 L61 66 L69 69 L61 72 L58 80 L55 72 L47 69 L55 66 Z" fill="#ffe28c" />
          <path d="M168 104 L170 110 L176 112 L170 114 L168 120 L166 114 L160 112 L166 110 Z" fill="#b4dbfa" />
          <path d="M84 36 L86 41 L91 43 L86 45 L84 50 L82 45 L77 43 L82 41 Z" fill="#d7c9fb" />
          <circle cx="48" cy="108" r="3.2" fill="#ffe69f" />
          <circle cx="144" cy="138" r="3.6" fill="#ffffff" />
        </svg>
      );

    case 'pillow':
      return (
        <svg viewBox="0 0 200 200" className={sizeClass} role="img" aria-label="М'яка подушка">
          <defs>
            <radialGradient id={`${uid}-pl-glow`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#f0ebff" stopOpacity="0.98" />
              <stop offset="58%" stopColor="#d2e8ff" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </radialGradient>
            <radialGradient id={`${uid}-pl-body`} cx="40%" cy="32%" r="72%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="48%" stopColor="#e8e0fa" />
              <stop offset="86%" stopColor="#c1b2ea" />
              <stop offset="100%" stopColor="#9f8ed1" />
            </radialGradient>
            <linearGradient id={`${uid}-pl-gold`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fff0b5" />
              <stop offset="100%" stopColor="#d8a53a" />
            </linearGradient>
          </defs>
          <circle cx="100" cy="100" r="88" fill={`url(#${uid}-pl-glow)`} />
          <ellipse cx="100" cy="150" rx="64" ry="12" fill="#6b6e99" fillOpacity="0.2" />
          {/* Golden tassels on 4 corners */}
          <g fill={`url(#${uid}-pl-gold)`}>
            <circle cx="34" cy="58" r="7" />
            <circle cx="166" cy="58" r="7" />
            <circle cx="34" cy="140" r="7" />
            <circle cx="166" cy="140" r="7" />
          </g>
          {/* Plush rounded cushion body */}
          <path
            d="M36 60 C68 48 132 48 164 60 C176 92 176 112 164 140 C132 152 68 152 36 140 C24 112 24 92 36 60 Z"
            fill={`url(#${uid}-pl-body)`}
            stroke="#f7f4ff"
            strokeWidth="3"
          />
          {/* Specular soft pillow puff highlight */}
          <ellipse cx="78" cy="78" rx="32" ry="13" fill="#ffffff" fillOpacity="0.7" transform="rotate(-10 78 78)" />
          {/* Cute serene sleepy eyes & tiny smile */}
          <path d="M74 102 C79 108 87 108 92 102" fill="none" stroke="#534978" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M108 102 C113 108 121 108 126 102" fill="none" stroke="#534978" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M95 114 C98 117 102 117 105 114" fill="none" stroke="#534978" strokeWidth="2.6" strokeLinecap="round" />
          <ellipse cx="67" cy="112" rx="7" ry="4" fill="#f3b8c8" opacity="0.65" />
          <ellipse cx="133" cy="112" rx="7" ry="4" fill="#f3b8c8" opacity="0.65" />
          {/* Gold embroidered tiny star on top corner */}
          <path d="M142 74 L144.5 80 L151 82 L144.5 84 L142 90 L139.5 84 L133 82 L139.5 80 Z" fill={`url(#${uid}-pl-gold)`} />
          {/* Dreamy tiny floating clouds/stars */}
          <path d="M62 34 L64.5 40 L70.5 42 L64.5 44 L62 50 L59.5 44 L53.5 42 L59.5 40 Z" fill="#f5cb66" />
          <path d="M142 36 L144 40.5 L148.5 42 L144 43.5 L142 48 L140 43.5 L135.5 42 L140 40.5 Z" fill="#a8d4f8" />
        </svg>
      );

    case 'star':
      return (
        <svg viewBox="0 0 200 200" className={sizeClass} role="img" aria-label="Золота зірка">
          <defs>
            <radialGradient id={`${uid}-st-glow`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fff7cc" stopOpacity="1" />
              <stop offset="48%" stopColor="#f8d878" stopOpacity="0.52" />
              <stop offset="100%" stopColor="#d4e5fb" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`${uid}-st-gold1`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fff7cb" />
              <stop offset="45%" stopColor="#f5c650" />
              <stop offset="100%" stopColor="#c98d1f" />
            </linearGradient>
            <linearGradient id={`${uid}-st-shade`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#e6ac32" />
              <stop offset="100%" stopColor="#aa7014" />
            </linearGradient>
          </defs>
          <circle cx="100" cy="100" r="88" fill={`url(#${uid}-st-glow)`} />
          {/* 3D faceted golden star */}
          <path
            d="M100 22 L122 72 L176 76 L135 112 L148 166 L100 137 L52 166 L65 112 L24 76 L78 72 Z"
            fill={`url(#${uid}-st-gold1)`}
            stroke="#fff7da"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Beveled shadow facets for genuine 3D sculptural depth */}
          <polygon points="100,100 100,22 122,72" fill="#fff3bd" opacity="0.6" />
          <polygon points="100,100 176,76 135,112" fill={`url(#${uid}-st-shade)`} opacity="0.35" />
          <polygon points="100,100 148,166 100,137" fill={`url(#${uid}-st-shade)`} opacity="0.45" />
          <polygon points="100,100 65,112 24,76" fill="#fff7da" opacity="0.45" />
          <polygon points="100,100 52,166 65,112" fill={`url(#${uid}-st-shade)`} opacity="0.28" />
          {/* Cute joyful tiny sparkle face inside */}
          <circle cx="88" cy="96" r="3.6" fill="#704a10" />
          <circle cx="112" cy="96" r="3.6" fill="#704a10" />
          <circle cx="89.2" cy="94.7" r="1.2" fill="#ffffff" />
          <circle cx="113.2" cy="94.7" r="1.2" fill="#ffffff" />
          <path d="M93 106 C97 111 103 111 107 106" fill="none" stroke="#704a10" strokeWidth="2.6" strokeLinecap="round" />
          <ellipse cx="80" cy="105" rx="4.5" ry="2.6" fill="#f79c6d" opacity="0.55" />
          <ellipse cx="120" cy="105" rx="4.5" ry="2.6" fill="#f79c6d" opacity="0.55" />
          {/* Orbiting tiny diamond stars */}
          <path d="M40 42 L43 49 L50 52 L43 55 L40 62 L37 55 L30 52 L37 49 Z" fill="#ffffff" />
          <path d="M162 128 L164.5 134 L170.5 136.5 L164.5 139 L162 145 L159.5 139 L153.5 136.5 L159.5 134 Z" fill="#fff3b5" />
          <circle cx="154" cy="40" r="3.5" fill="#d9cfff" />
        </svg>
      );

    case 'bell':
      return (
        <svg viewBox="0 0 200 200" className={sizeClass} role="img" aria-label="Срібний дзвіночок">
          <defs>
            <radialGradient id={`${uid}-bl-glow`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="56%" stopColor="#c9dcf2" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#d9d0f2" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`${uid}-bl-silver`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#9aaac2" />
              <stop offset="28%" stopColor="#ffffff" />
              <stop offset="52%" stopColor="#d5e0ee" />
              <stop offset="78%" stopColor="#8e9fb8" />
              <stop offset="100%" stopColor="#c2d0e3" />
            </linearGradient>
            <linearGradient id={`${uid}-bl-ribbon`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#b5a5eb" />
              <stop offset="100%" stopColor="#7762bd" />
            </linearGradient>
            <linearGradient id={`${uid}-bl-rim`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#7e8ea8" />
              <stop offset="50%" stopColor="#e8f0fa" />
              <stop offset="100%" stopColor="#6c7d99" />
            </linearGradient>
          </defs>
          <circle cx="100" cy="100" r="88" fill={`url(#${uid}-bl-glow)`} />
          {/* Gentle sound wave arcs */}
          <path d="M36 94 C28 106 30 124 40 134" fill="none" stroke="#9ac8f2" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
          <path d="M164 94 C172 106 170 124 160 134" fill="none" stroke="#9ac8f2" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
          {/* Clapper orb */}
          <circle cx="100" cy="150" r="13" fill={`url(#${uid}-bl-silver)`} stroke="#8495ad" strokeWidth="1.5" />
          {/* Bell dome tilted joyfully */}
          <g transform="rotate(-6 100 96)">
            <path
              d="M100 44 C70 44 58 76 52 114 C48 131 36 138 36 142 C36 150 164 150 164 142 C164 138 152 131 148 114 C142 76 130 44 100 44 Z"
              fill={`url(#${uid}-bl-silver)`}
              stroke="#eef5fc"
              strokeWidth="2"
            />
            <ellipse cx="100" cy="142" rx="63" ry="9" fill={`url(#${uid}-bl-rim)`} opacity="0.55" />
            {/* Glossy vertical specular crescent */}
            <path d="M81 58 C69 78 65 104 61 128" fill="none" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" opacity="0.72" />
            {/* Top ring */}
            <circle cx="100" cy="39" r="9" fill="none" stroke="#a6b5cc" strokeWidth="5" />
            {/* Soft lavender bow on top */}
            <path d="M100 48 C82 32 62 38 66 56 C70 68 88 58 100 52 Z" fill={`url(#${uid}-bl-ribbon)`} />
            <path d="M100 48 C118 32 138 38 134 56 C130 68 112 58 100 52 Z" fill={`url(#${uid}-bl-ribbon)`} />
            <path d="M95 52 L82 78 L93 74 L100 56 Z" fill="#9a88dc" />
            <path d="M105 52 L118 78 L107 74 L100 56 Z" fill="#826ec7" />
            <circle cx="100" cy="51" r="7" fill="#f3cd6e" stroke="#fff6d6" strokeWidth="1.5" />
          </g>
          {/* Floating golden sparkles */}
          <path d="M156 50 L158.5 56 L165 58.5 L158.5 61 L156 67 L153.5 61 L147 58.5 L153.5 56 Z" fill="#f3cb6c" />
          <path d="M44 58 L46 63 L51 65 L46 67 L44 72 L42 67 L37 65 L42 63 Z" fill="#ffffff" />
        </svg>
      );

    case 'rainbow':
      return (
        <svg viewBox="0 0 200 200" className={sizeClass} role="img" aria-label="Веселка">
          <defs>
            <radialGradient id={`${uid}-rb-glow`} cx="50%" cy="54%" r="50%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
              <stop offset="56%" stopColor="#d8e9ff" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#e6def8" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`${uid}-rb-cloud`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="72%" stopColor="#e8f1fc" />
              <stop offset="100%" stopColor="#cbdcf2" />
            </linearGradient>
          </defs>
          <circle cx="100" cy="100" r="88" fill={`url(#${uid}-rb-glow)`} />
          {/* Soft pastel luminous rainbow arcs */}
          <g fill="none" strokeLinecap="round">
            <path d="M28 128 A72 72 0 0 1 172 128" stroke="#f29cb8" strokeWidth="14" />
            <path d="M41 128 A59 59 0 0 1 159 128" stroke="#f9c27a" strokeWidth="13" />
            <path d="M53 128 A47 47 0 0 1 147 128" stroke="#f8e57f" strokeWidth="12" />
            <path d="M64 128 A36 36 0 0 1 136 128" stroke="#8ad9b8" strokeWidth="11" />
            <path d="M74 128 A26 26 0 0 1 126 128" stroke="#89c4f4" strokeWidth="10" />
            <path d="M83 128 A17 17 0 0 1 117 128" stroke="#b59be8" strokeWidth="9" />
          </g>
          {/* Glossy translucent highlight sheen over top arc */}
          <path
            d="M44 102 A64 64 0 0 1 118 56"
            fill="none"
            stroke="#ffffff"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.58"
          />
          {/* Left fluffy 3D cloud */}
          <g fill={`url(#${uid}-rb-cloud)`}>
            <circle cx="34" cy="130" r="18" />
            <circle cx="54" cy="124" r="20" />
            <circle cx="72" cy="132" r="16" />
            <rect x="30" y="128" width="44" height="20" rx="10" />
          </g>
          {/* Right fluffy 3D cloud */}
          <g fill={`url(#${uid}-rb-cloud)`}>
            <circle cx="128" cy="132" r="16" />
            <circle cx="146" cy="124" r="20" />
            <circle cx="166" cy="130" r="18" />
            <rect x="126" y="128" width="44" height="20" rx="10" />
          </g>
          {/* Golden & white sparkles */}
          <path d="M100 30 L102.8 37 L110 39.8 L102.8 42.6 L100 49.6 L97.2 42.6 L90 39.8 L97.2 37 Z" fill="#f5cb66" />
          <path d="M162 64 L164.2 69.5 L170 71.7 L164.2 73.9 L162 79.4 L159.8 73.9 L154 71.7 L159.8 69.5 Z" fill="#ffffff" />
          <path d="M36 74 L38 79 L43 81 L38 83 L36 88 L34 83 L29 81 L34 79 Z" fill="#c9bcee" />
        </svg>
      );

    case 'gift':
      return (
        <svg viewBox="0 0 200 200" className={sizeClass} role="img" aria-label="Таємничий подарунок">
          <defs>
            <radialGradient id={`${uid}-gf-glow`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fff4cf" stopOpacity="0.95" />
              <stop offset="56%" stopColor="#e6d6fb" stopOpacity="0.58" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`${uid}-gf-box`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#b9a8ee" />
              <stop offset="52%" stopColor="#8d75cc" />
              <stop offset="100%" stopColor="#654ea3" />
            </linearGradient>
            <linearGradient id={`${uid}-gf-lid`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#cbbdf4" />
              <stop offset="50%" stopColor="#9f8ad9" />
              <stop offset="100%" stopColor="#7760b5" />
            </linearGradient>
            <linearGradient id={`${uid}-gf-gold`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fff1b5" />
              <stop offset="48%" stopColor="#e8b84b" />
              <stop offset="100%" stopColor="#b57f1f" />
            </linearGradient>
          </defs>
          <circle cx="100" cy="100" r="88" fill={`url(#${uid}-gf-glow)`} />
          <ellipse cx="100" cy="160" rx="56" ry="10" fill="#5e5787" fillOpacity="0.22" />
          {/* Gift box base */}
          <rect x="46" y="88" width="108" height="72" rx="10" fill={`url(#${uid}-gf-box)`} />
          {/* Subtle pattern polka stars */}
          <circle cx="66" cy="112" r="3" fill="#ffffff" opacity="0.26" />
          <circle cx="136" cy="142" r="3" fill="#ffffff" opacity="0.26" />
          <circle cx="66" cy="144" r="2.2" fill="#ffe699" opacity="0.4" />
          <circle cx="134" cy="114" r="2.2" fill="#ffe699" opacity="0.4" />
          {/* Lid shadow */}
          <rect x="46" y="88" width="108" height="9" fill="#3e2d6e" opacity="0.2" />
          {/* Gift lid */}
          <rect x="38" y="68" width="124" height="24" rx="7" fill={`url(#${uid}-gf-lid)`} stroke="#ede6ff" strokeWidth="1.5" />
          {/* Gold vertical & horizontal satin ribbon */}
          <rect x="89" y="68" width="22" height="92" fill={`url(#${uid}-gf-gold)`} />
          <rect x="46" y="114" width="108" height="14" fill={`url(#${uid}-gf-gold)`} opacity="0.92" />
          <rect x="92" y="70" width="5" height="88" fill="#fff7da" opacity="0.45" />
          {/* Big sculpted golden bow */}
          <path d="M100 68 C78 32 42 40 50 64 C56 78 86 72 100 68 Z" fill={`url(#${uid}-gf-gold)`} stroke="#fff6d4" strokeWidth="1.5" />
          <path d="M100 68 C122 32 158 40 150 64 C144 78 114 72 100 68 Z" fill={`url(#${uid}-gf-gold)`} stroke="#fff6d4" strokeWidth="1.5" />
          <ellipse cx="100" cy="67" rx="11" ry="9" fill="#f5c95d" stroke="#fff7da" strokeWidth="1.5" />
          {/* Sparkles */}
          <path d="M56 30 L58.5 36 L65 38.5 L58.5 41 L56 47 L53.5 41 L47 38.5 L53.5 36 Z" fill="#f5cb66" />
          <path d="M150 32 L152 37 L157 39 L152 41 L150 46 L148 41 L143 39 L148 37 Z" fill="#a8d8fa" />
        </svg>
      );

    case 'mittens':
      return (
        <svg viewBox="0 0 200 200" className={sizeClass} role="img" aria-label="Теплі рукавички">
          <defs>
            <radialGradient id={`${uid}-mt-glow`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#f0f6ff" stopOpacity="0.98" />
              <stop offset="56%" stopColor="#d9e7fa" stopOpacity="0.62" />
              <stop offset="100%" stopColor="#e5ddf7" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`${uid}-mt-blue`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#a7d4f8" />
              <stop offset="58%" stopColor="#6ba5db" />
              <stop offset="100%" stopColor="#4f7fb5" />
            </linearGradient>
            <linearGradient id={`${uid}-mt-lav`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#cfc2f6" />
              <stop offset="58%" stopColor="#9f8ad9" />
              <stop offset="100%" stopColor="#7761b5" />
            </linearGradient>
            <linearGradient id={`${uid}-mt-fur`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#e6edf7" />
            </linearGradient>
          </defs>
          <circle cx="100" cy="100" r="88" fill={`url(#${uid}-mt-glow)`} />
          {/* Braided string connecting mittens */}
          <path d="M68 48 C82 22 118 22 132 48" fill="none" stroke="#d9a641" strokeWidth="4" strokeLinecap="round" strokeDasharray="3 5" />
          {/* Left mitten (sky blue) */}
          <g transform="rotate(-16 68 104)">
            <path
              d="M42 96 C42 62 94 62 94 96 L94 126 C94 134 42 134 42 126 Z"
              fill={`url(#${uid}-mt-blue)`}
            />
            <ellipse cx="97" cy="108" rx="14" ry="11" transform="rotate(-30 97 108)" fill={`url(#${uid}-mt-blue)`} />
            {/* Cozy snow-white knitted cuff */}
            <rect x="37" y="124" width="62" height="24" rx="10" fill={`url(#${uid}-mt-fur)`} stroke="#d4e0ee" strokeWidth="1.5" />
            {/* Delicate heart knit */}
            <path d="M68 104 C68 98 59 95 57 102 C55 107 68 116 68 116 C68 116 81 107 79 102 C77 95 68 98 68 104 Z" fill="#ffffff" opacity="0.88" />
          </g>
          {/* Right mitten (soft lavender) */}
          <g transform="rotate(16 132 104)">
            <path
              d="M106 96 C106 62 158 62 158 96 L158 126 C158 134 106 134 106 126 Z"
              fill={`url(#${uid}-mt-lav)`}
            />
            <ellipse cx="103" cy="108" rx="14" ry="11" transform="rotate(30 103 108)" fill={`url(#${uid}-mt-lav)`} />
            <rect x="101" y="124" width="62" height="24" rx="10" fill={`url(#${uid}-mt-fur)`} stroke="#d8d0ec" strokeWidth="1.5" />
            {/* Delicate star knit */}
            <path d="M132 94 L135 102 L143 103 L137 108 L139 116 L132 111 L125 116 L127 108 L121 103 L129 102 Z" fill="#fff6d4" opacity="0.9" />
          </g>
          {/* Tiny floating snow sparkles */}
          <path d="M100 18 L102 23.5 L107.5 25.5 L102 27.5 L100 33 L98 27.5 L92.5 25.5 L98 23.5 Z" fill="#f3cb6c" />
          <circle cx="38" cy="64" r="3.2" fill="#ffffff" />
          <circle cx="164" cy="64" r="3.2" fill="#ffe6a0" />
        </svg>
      );

    case 'moon':
    default:
      return (
        <svg viewBox="0 0 200 200" className={sizeClass} role="img" aria-label="Чарівний місяць">
          <defs>
            <radialGradient id={`${uid}-mn-glow`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fff6cf" stopOpacity="0.98" />
              <stop offset="52%" stopColor="#d3c8f5" stopOpacity="0.58" />
              <stop offset="100%" stopColor="#c7e2fc" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`${uid}-mn-cres`} x1="15%" y1="10%" x2="85%" y2="90%">
              <stop offset="0%" stopColor="#fffbe0" />
              <stop offset="46%" stopColor="#f5d16c" />
              <stop offset="100%" stopColor="#cc982e" />
            </linearGradient>
            <linearGradient id={`${uid}-mn-cloud`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#dbe4f6" />
            </linearGradient>
          </defs>
          <circle cx="100" cy="100" r="88" fill={`url(#${uid}-mn-glow)`} />
          {/* Sculpted glowing golden crescent moon */}
          <path
            d="M114 28 C72 28 38 61 38 102 C38 143 72 176 114 176 C140 176 163 162 176 141 C166 146 154 148 141 148 C100 148 67 116 67 76 C67 56 76 38 90 25 C98 27 106 28 114 28 Z"
            fill={`url(#${uid}-mn-cres)`}
            stroke="#fff7db"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Gentle sleepy smile on the crescent */}
          <path d="M56 104 C61 110 68 110 73 104" fill="none" stroke="#855c14" strokeWidth="3" strokeLinecap="round" opacity="0.72" />
          <path d="M62 118 C66 121 71 121 74 118" fill="none" stroke="#855c14" strokeWidth="2.4" strokeLinecap="round" opacity="0.65" />
          {/* Hanging little star charm */}
          <line x1="138" y1="36" x2="138" y2="86" stroke="#f3cb6c" strokeWidth="2.2" strokeDasharray="3 4" />
          <path
            d="M138 76 L143 89 L157 90 L146 99 L150 112 L138 105 L126 112 L130 99 L119 90 L133 89 Z"
            fill="#fff3b5"
            stroke="#d8a22f"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Cozy tiny cloud at bottom */}
          <g fill={`url(#${uid}-mn-cloud)`}>
            <circle cx="94" cy="154" r="14" />
            <circle cx="114" cy="148" r="17" />
            <circle cx="134" cy="155" r="13" />
            <rect x="90" y="152" width="48" height="16" rx="8" />
          </g>
          <path d="M158 38 L160.5 44 L167 46.5 L160.5 49 L158 55 L155.5 49 L149 46.5 L155.5 44 Z" fill="#ffffff" />
          <circle cx="122" cy="54" r="3" fill="#fff5cc" />
          <circle cx="38" cy="56" r="2.8" fill="#d9cefa" />
        </svg>
      );
  }
}

import type { DeskTrinketId } from '../types/game';

export type DeskPropIconId =
  | DeskTrinketId
  | 'decor_cactus'
  | 'decor_mug'
  | 'decor_frame'
  | 'decor_lamp'
  | 'printer_fast'
  | 'qris_turbo'
  | 'cash_counter'
  | 'ergo_chair'
  | string;

interface DeskPropIconProps {
  id: DeskPropIconId;
  className?: string;
}

const BG_MAP: Record<string, string> = {
  trinket_maneki: 'bg-[#fdecd4]',
  trinket_plant: 'bg-[#e3f1e5]',
  trinket_polaroid: 'bg-[#f8ead7]',
  trinket_signal: 'bg-[#e5efe8]',
  trinket_piggy: 'bg-[#faecd9]',
  trinket_fan: 'bg-[#f7e9cb]',
  trinket_snowglobe: 'bg-[#e3eef3]',
  trinket_diffuser: 'bg-[#efe8df]',
  trinket_candy: 'bg-[#fae6e8]',
  trinket_neon: 'bg-[#2a2736]',
  trinket_sunflower: 'bg-[#fdf4d6]',
  decor_cactus: 'bg-[#e4f0e2]',
  decor_mug: 'bg-[#e6ede6]',
  decor_frame: 'bg-[#f6e8d4]',
  decor_lamp: 'bg-[#f9ebd0]',
  printer_fast: 'bg-[#e5ecea]',
  qris_turbo: 'bg-[#e1eff0]',
  cash_counter: 'bg-[#f2e8d4]',
  ergo_chair: 'bg-[#e7ece9]',
};

function renderPropSvg(id: string) {
  switch (id) {
    case 'trinket_maneki':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <ellipse cx="32" cy="54" rx="16" ry="4" fill="#c9ae89" opacity="0.55" />
          {/* Raised paw */}
          <path d="M44 33c0-7 3-13 6-13s4 4 3 11l-1 10h-8z" fill="#fffaf0" stroke="#7d5a3b" strokeWidth="2" strokeLinejoin="round" />
          <ellipse cx="50" cy="24" rx="2.2" ry="1.8" fill="#ea8a82" />
          {/* Body */}
          <path d="M18 52c-2-12 2-22 14-22s16 10 14 22z" fill="#fffaf0" stroke="#7d5a3b" strokeWidth="2" strokeLinejoin="round" />
          {/* Head & Ears */}
          <path d="M20 22l-3-10 9 5M44 22l3-10-9 5" fill="#fffaf0" stroke="#7d5a3b" strokeWidth="2" strokeLinejoin="round" />
          <path d="M20 19l-1.5-4.5 4.5 2.5M44 19l1.5-4.5-4.5 2.5" fill="#ea8a82" />
          <ellipse cx="32" cy="27" rx="14" ry="11.5" fill="#fffaf0" stroke="#7d5a3b" strokeWidth="2" />
          {/* Eyes & blush */}
          <path d="M24 27c1.2-2 3.2-2 4.4 0M35.6 27c1.2-2 3.2-2 4.4 0" fill="none" stroke="#3b2c22" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="22.5" cy="30.5" rx="2.6" ry="1.5" fill="#f3a69e" opacity="0.8" />
          <ellipse cx="41.5" cy="30.5" rx="2.6" ry="1.5" fill="#f3a69e" opacity="0.8" />
          <path d="M30 30h4l-2 2z" fill="#d46359" />
          {/* Red collar & gold bell */}
          <path d="M21 37c4 3 18 3 22 0" fill="none" stroke="#c84338" strokeWidth="4" strokeLinecap="round" />
          <circle cx="32" cy="40.5" r="4.2" fill="#f0c24d" stroke="#8a6318" strokeWidth="1.5" />
          <path d="M29.5 41h5" stroke="#8a6318" strokeWidth="1.4" strokeLinecap="round" />
          {/* Oval koban coin */}
          <rect x="27" y="46" width="10" height="7" rx="3" fill="#f4cf63" stroke="#8a6318" strokeWidth="1.3" />
        </svg>
      );

    case 'trinket_plant':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <ellipse cx="32" cy="54" rx="14" ry="3.5" fill="#9fb59f" opacity="0.55" />
          {/* Succulent rosette */}
          <path d="M32 34c-11-3-16-10-12-16 6 2 10 8 12 16z" fill="#5e9f76" stroke="#2c5c3f" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M32 34c11-3 16-10 12-16-6 2-10 8-12 16z" fill="#6fb085" stroke="#2c5c3f" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M32 34c-6-9-6-19 0-22 6 3 6 13 0 22z" fill="#82c495" stroke="#2c5c3f" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M32 34c-13 0-17-6-15-10 6 0 11 4 15 10z" fill="#4f8b66" stroke="#2c5c3f" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M32 34c13 0 17-6 15-10-6 0-11 4-15 10z" fill="#5a9972" stroke="#2c5c3f" strokeWidth="1.6" strokeLinejoin="round" />
          {/* Soil */}
          <ellipse cx="32" cy="35" rx="13" ry="3.2" fill="#5b402c" />
          {/* Pastel ceramic pot */}
          <path d="M19 35h26l-3.5 18H22.5z" fill="#e9b79c" stroke="#85513b" strokeWidth="2" strokeLinejoin="round" />
          <rect x="17" y="33" width="30" height="5.5" rx="2.5" fill="#f3cbb3" stroke="#85513b" strokeWidth="1.8" />
          <path d="M23 44h18" stroke="#fff2ea" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
        </svg>
      );

    case 'trinket_polaroid':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <g transform="rotate(-6 32 32)">
            <rect x="14" y="10" width="36" height="44" rx="3" fill="#fffcf5" stroke="#8b7355" strokeWidth="2" />
            <rect x="18" y="14" width="28" height="27" rx="1.5" fill="#f5c694" />
            {/* Sunset sky & hills */}
            <circle cx="32" cy="24" r="5" fill="#ffe9a8" />
            <path d="M18 35l9-9 8 7 6-5 5 7v6H18z" fill="#4f7c60" />
            <path d="M18 38h28v3H18z" fill="#29483b" />
            {/* Little tape on top */}
            <rect x="26" y="7" width="12" height="5.5" rx="1" fill="#e8c373" opacity="0.88" stroke="#a67c2e" strokeWidth="1" />
            {/* Handwritten line */}
            <path d="M23 47h18" stroke="#8b7355" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
          </g>
        </svg>
      );

    case 'trinket_signal':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <ellipse cx="32" cy="55" rx="14" ry="3.5" fill="#8ca394" opacity="0.55" />
          {/* Base plinth */}
          <rect x="22" y="48" width="20" height="7" rx="2" fill="#525d59" stroke="#262e2b" strokeWidth="1.8" />
          {/* Striped mast */}
          <rect x="29" y="12" width="6" height="36" fill="#f7f3ea" stroke="#262e2b" strokeWidth="1.8" />
          <rect x="29.5" y="19" width="5" height="6" fill="#c83c30" />
          <rect x="29.5" y="31" width="5" height="6" fill="#c83c30" />
          {/* Semaphore blade (tilted up = aman / hijau) */}
          <g transform="rotate(-18 32 18)">
            <rect x="31" y="14" width="22" height="8" rx="2" fill="#2f8f5c" stroke="#18472f" strokeWidth="1.8" />
            <rect x="44" y="14" width="4" height="8" fill="#f7f3ea" />
          </g>
          {/* Red stop lamp housing */}
          <circle cx="32" cy="12" r="4" fill="#d94638" stroke="#5e1f19" strokeWidth="1.5" />
          <circle cx="31" cy="11" r="1.2" fill="#ffd2cb" />
        </svg>
      );

    case 'trinket_piggy':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <ellipse cx="32" cy="54" rx="16" ry="3.8" fill="#c8a882" opacity="0.55" />
          {/* Tail feathers */}
          <path d="M18 37c-7-4-9-11-4-15 3 2 5 6 6 10" fill="#d14234" stroke="#6b2019" strokeWidth="1.8" strokeLinejoin="round" />
          {/* Ceramic rooster body */}
          <ellipse cx="32" cy="38" rx="15" ry="12.5" fill="#fffaf0" stroke="#785e46" strokeWidth="2" />
          {/* Red comb & beak */}
          <path d="M36 21c1-5 5-6 6-3 2-3 5-1 4 4" fill="#d94032" stroke="#6b2019" strokeWidth="1.5" strokeLinejoin="round" />
          <ellipse cx="42" cy="27" rx="6.5" ry="6" fill="#fffaf0" stroke="#785e46" strokeWidth="1.8" />
          <path d="M48 26l6 2-6 2.5z" fill="#e8a435" stroke="#855814" strokeWidth="1.2" strokeLinejoin="round" />
          <circle cx="44" cy="26" r="1.4" fill="#2c241d" />
          {/* Classic rooster floral motif */}
          <path d="M24 41c3-4 8-4 11 0" fill="none" stroke="#c84338" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M26 44h9" stroke="#36754f" strokeWidth="2.2" strokeLinecap="round" />
          {/* Coin slot */}
          <rect x="27" y="25.5" width="7.5" height="2.4" rx="1.2" fill="#4f3926" />
          {/* Gold coin dropping */}
          <circle cx="31" cy="18" r="4.5" fill="#f3c649" stroke="#8f6514" strokeWidth="1.4" />
        </svg>
      );

    case 'trinket_fan':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <g transform="rotate(15 32 34)">
            {/* Bamboo handle */}
            <rect x="29.5" y="39" width="5" height="17" rx="2" fill="#b88446" stroke="#66431e" strokeWidth="1.8" />
            {/* Woven bamboo blade */}
            <path d="M12 31C12 16 21 9 32 9s20 7 20 22c0 8-7 11-20 11s-20-3-20-11z" fill="#e8bf74" stroke="#7d5622" strokeWidth="2" />
            {/* Cross-weave pattern */}
            <path d="M18 22l28 14M46 22L18 36M22 14l22 26M42 14L20 40" stroke="#ba8a3d" strokeWidth="1.4" opacity="0.68" />
            <path d="M12 31C12 16 21 9 32 9s20 7 20 22c0 8-7 11-20 11s-20-3-20-11z" fill="none" stroke="#7d5622" strokeWidth="2" />
          </g>
        </svg>
      );

    case 'trinket_snowglobe':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <ellipse cx="32" cy="54" rx="15" ry="3.5" fill="#8ea3ad" opacity="0.55" />
          {/* Wooden base */}
          <path d="M18 45h28l-2 9H20z" fill="#704e32" stroke="#3b2615" strokeWidth="2" strokeLinejoin="round" />
          {/* Glass dome */}
          <circle cx="32" cy="29" r="18" fill="#d9eef7" stroke="#5c8496" strokeWidth="2" />
          {/* Ground snow */}
          <path d="M17 37c4-3 26-3 30 0a16 16 0 0 1-30 0z" fill="#f7fbff" />
          {/* Mini steam train inside */}
          <rect x="23" y="30" width="16" height="8" rx="1.5" fill="#c8513c" stroke="#5e241b" strokeWidth="1.2" />
          <rect x="33" y="25" width="4" height="5" fill="#3a454d" />
          <circle cx="27" cy="39" r="2.2" fill="#2c3338" />
          <circle cx="35" cy="39" r="2.2" fill="#2c3338" />
          {/* Sparkles / snow */}
          <circle cx="24" cy="20" r="1.6" fill="#ffffff" />
          <circle cx="38" cy="18" r="1.4" fill="#ffffff" />
          <circle cx="42" cy="28" r="1.2" fill="#ffffff" />
          <circle cx="21" cy="27" r="1.1" fill="#ffffff" />
          {/* Glass highlight arc */}
          <path d="M22 19a13 13 0 0 1 10-4" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" opacity="0.85" />
        </svg>
      );

    case 'trinket_diffuser':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <ellipse cx="32" cy="54" rx="15" ry="3.5" fill="#b8aa99" opacity="0.55" />
          {/* Soft aroma mist wisps */}
          <path d="M32 20c-3-4 3-7 0-11M27 22c-2-3 2-5 0-8M37 22c-2-3 2-5 0-8" fill="none" stroke="#9ec4c9" strokeWidth="2" strokeLinecap="round" />
          {/* Ceramic dome body */}
          <path d="M18 52c0-15 6-29 14-29s14 14 14 29z" fill="#f7f1e6" stroke="#857461" strokeWidth="2" strokeLinejoin="round" />
          {/* Warm LED accent ring */}
          <path d="M19.5 46h25" stroke="#f2ba52" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="32" cy="23.5" r="2.2" fill="#b5a38d" />
          {/* Subtle wood collar */}
          <rect x="20" y="50" width="24" height="4" rx="1.5" fill="#a87c4f" />
        </svg>
      );

    case 'trinket_candy':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <ellipse cx="32" cy="54" rx="15" ry="3.5" fill="#bfa2a6" opacity="0.5" />
          {/* Glass jar */}
          <rect x="17" y="21" width="30" height="32" rx="7" fill="#fff7f9" stroke="#7d9aa3" strokeWidth="2" />
          {/* Colorful candies inside */}
          <circle cx="25" cy="45" r="5" fill="#eb6c5e" />
          <circle cx="34" cy="46" r="5" fill="#f2bf49" />
          <circle cx="40" cy="42" r="4.5" fill="#63b584" />
          <circle cx="28" cy="37" r="4.6" fill="#70a5d9" />
          <circle cx="37" cy="35" r="4.5" fill="#e887a8" />
          <circle cx="32" cy="40" r="3.6" fill="#f5d47a" />
          {/* Jar lid */}
          <rect x="20" y="13" width="24" height="7" rx="2.5" fill="#c58a2c" stroke="#6e4b14" strokeWidth="1.8" />
          <circle cx="32" cy="11" r="2.8" fill="#e8c373" stroke="#6e4b14" strokeWidth="1.5" />
          {/* Glass shine */}
          <path d="M21 26v16" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" opacity="0.85" />
        </svg>
      );

    case 'trinket_neon':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          {/* Glowing frame */}
          <rect x="10" y="16" width="44" height="28" rx="6" fill="#3a2f4d" stroke="#ffbd5c" strokeWidth="3" />
          <rect x="13" y="19" width="38" height="22" rx="4" fill="none" stroke="#ff8269" strokeWidth="1.4" opacity="0.85" />
          <text
            x="32"
            y="34"
            textAnchor="middle"
            fill="#ffe2a1"
            fontSize="12"
            fontWeight="800"
            fontFamily="sans-serif"
            letterSpacing="1"
          >
            OPEN
          </text>
          {/* Stand base */}
          <rect x="20" y="45" width="24" height="7" rx="2.5" fill="#4f485e" stroke="#1e1b26" strokeWidth="1.5" />
          <rect x="29" y="42" width="6" height="4" fill="#685e7a" />
        </svg>
      );

    case 'trinket_sunflower':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <ellipse cx="32" cy="55" rx="14" ry="3.4" fill="#c7ae89" opacity="0.55" />
          {/* Stem & 2 tiny leaves */}
          <path d="M32 39V26" stroke="#4f8f56" strokeWidth="4" strokeLinecap="round" />
          <path
            d="M31 35c-6-4-11-3-12 0 3 3 8 3 12 0z"
            fill="#68b86d"
            stroke="#326336"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M33 33c6-4 11-3 12 0-3 3-8 3-12 0z"
            fill="#78c47c"
            stroke="#326336"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Sunflower petals */}
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
            <ellipse
              key={deg}
              cx="32"
              cy="10"
              rx="3.4"
              ry="6.6"
              fill={deg % 60 === 0 ? '#ffd230' : '#f5b81e'}
              stroke="#c7880f"
              strokeWidth="0.9"
              transform={`rotate(${deg} 32 21)`}
            />
          ))}
          {/* Warm brown smiling center */}
          <circle cx="32" cy="21" r="8.2" fill="#6b4022" stroke="#422511" strokeWidth="1.5" />
          <circle cx="29.3" cy="20" r="1.1" fill="#fff2d6" />
          <circle cx="34.7" cy="20" r="1.1" fill="#fff2d6" />
          <path
            d="M29.4 23c1.6 1.8 3.6 1.8 5.2 0"
            fill="none"
            stroke="#ffe1a8"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          {/* Pastel terracotta pot */}
          <path
            d="M19 39h26l-3.4 16H22.4z"
            fill="#e9a98e"
            stroke="#8a523c"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <rect
            x="17"
            y="37"
            width="30"
            height="5.2"
            rx="2.4"
            fill="#f4c2aa"
            stroke="#8a523c"
            strokeWidth="1.8"
          />
          <path d="M23 47h18" stroke="#fff3ec" strokeWidth="2" strokeLinecap="round" opacity="0.72" />
        </svg>
      );

    case 'decor_cactus':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <ellipse cx="32" cy="54" rx="13" ry="3.5" fill="#9eb099" opacity="0.5" />
          <path d="M26 36V20a6 6 0 0 1 12 0v16z" fill="#4e8f58" stroke="#28522e" strokeWidth="2" />
          <path d="M26 28h-4a3 3 0 0 1-3-3v-4M38 25h4a3 3 0 0 0 3-3v-3" fill="none" stroke="#4e8f58" strokeWidth="5.5" strokeLinecap="round" />
          <circle cx="32" cy="14" r="3" fill="#f0827a" />
          <path d="M20 36h24l-3 18H23z" fill="#c96e4b" stroke="#753922" strokeWidth="2" strokeLinejoin="round" />
          <rect x="18" y="34" width="28" height="5" rx="2" fill="#d9805d" stroke="#753922" strokeWidth="1.8" />
        </svg>
      );

    case 'decor_mug':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <ellipse cx="30" cy="53" rx="16" ry="3.5" fill="#9fb0a4" opacity="0.5" />
          <path d="M30 16c-2-3 2-5 0-8M36 17c-2-3 2-5 0-8" fill="none" stroke="#b0beb5" strokeWidth="2" strokeLinecap="round" />
          <path d="M44 26h5a6 6 0 0 1 0 12h-5" fill="none" stroke="#2b5c47" strokeWidth="4.5" strokeLinecap="round" />
          <rect x="16" y="21" width="28" height="31" rx="5" fill="#2b5c47" stroke="#183327" strokeWidth="2" />
          <rect x="16" y="33" width="28" height="4" fill="#d9ae57" />
          <ellipse cx="30" cy="23" rx="11" ry="2.6" fill="#5e3a20" />
        </svg>
      );

    case 'decor_frame':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <rect x="12" y="14" width="40" height="36" rx="3" fill="#8f6339" stroke="#4f3319" strokeWidth="2.2" />
          <rect x="17" y="19" width="30" height="26" fill="#f7e6c4" />
          <circle cx="38" cy="26" r="4" fill="#f2b84b" />
          <path d="M17 39l9-10 8 8 6-6 7 8v6H17z" fill="#4e7d58" />
          <path d="M17 42h30v3H17z" fill="#2d523a" />
        </svg>
      );

    case 'decor_lamp':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <ellipse cx="32" cy="54" rx="15" ry="3.5" fill="#bfa77e" opacity="0.5" />
          <path d="M22 30l-3-16h26l-3 16z" fill="#f2c468" stroke="#8f631b" strokeWidth="2" strokeLinejoin="round" />
          <ellipse cx="32" cy="30" rx="10" ry="3" fill="#fff0be" opacity="0.85" />
          <rect x="30" y="30" width="4" height="19" fill="#c58a2c" stroke="#6e4b14" strokeWidth="1.5" />
          <ellipse cx="32" cy="50" rx="12" ry="4" fill="#9c6c21" stroke="#54380c" strokeWidth="1.8" />
        </svg>
      );

    case 'printer_fast':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <rect x="20" y="12" width="24" height="14" rx="2" fill="#fffbf2" stroke="#5e6b64" strokeWidth="1.8" />
          <rect x="12" y="24" width="40" height="22" rx="4" fill="#2d473d" stroke="#182620" strokeWidth="2" />
          <rect x="18" y="38" width="28" height="14" rx="2" fill="#fffbf2" stroke="#5e6b64" strokeWidth="1.8" />
          <path d="M22 43h14M22 47h10" stroke="#c58a2c" strokeWidth="2" strokeLinecap="round" />
          <circle cx="44" cy="31" r="2.5" fill="#5ce091" />
        </svg>
      );

    case 'qris_turbo':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <rect x="16" y="10" width="32" height="44" rx="5" fill="#1e332b" stroke="#c58a2c" strokeWidth="2" />
          <rect x="21" y="17" width="22" height="22" rx="2" fill="#fffbf2" />
          <rect x="24" y="20" width="6" height="6" fill="#1e332b" />
          <rect x="34" y="20" width="6" height="6" fill="#1e332b" />
          <rect x="24" y="30" width="6" height="6" fill="#1e332b" />
          <path d="M35 30h5v5h-3v-2h-2z" fill="#2b7352" />
          <path d="M26 45h12" stroke="#e8c373" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'cash_counter':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <rect x="14" y="24" width="36" height="24" rx="4" fill="#3a5248" stroke="#182620" strokeWidth="2" />
          <rect x="20" y="14" width="24" height="12" rx="2" fill="#82c495" stroke="#285937" strokeWidth="1.8" />
          <rect x="20" y="31" width="16" height="8" rx="1.5" fill="#1a2621" />
          <path d="M23 35h10" stroke="#7ae0ac" strokeWidth="2" strokeLinecap="round" />
          <circle cx="43" cy="35" r="3" fill="#e8c373" />
        </svg>
      );

    case 'ergo_chair':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <rect x="21" y="12" width="22" height="24" rx="6" fill="#2b7352" stroke="#163b2a" strokeWidth="2" />
          <rect x="17" y="35" width="30" height="7" rx="3" fill="#1e332b" stroke="#0f1b16" strokeWidth="1.8" />
          <path d="M32 42v10M20 53h24" stroke="#4f5954" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="20" cy="54" r="2.5" fill="#2a2f2d" />
          <circle cx="44" cy="54" r="2.5" fill="#2a2f2d" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <rect x="16" y="20" width="32" height="28" rx="6" fill="#e8c373" stroke="#855f1d" strokeWidth="2" />
          <path d="M24 34h16" stroke="#855f1d" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
  }
}

export function DeskPropIcon({ id, className = 'h-14 w-14' }: DeskPropIconProps) {
  const bg = BG_MAP[id] ?? 'bg-[#efe5d1]';
  return (
    <div
      className={`icon-tap-bounce flex shrink-0 items-center justify-center rounded-xl border border-[#1e332b]/10 p-1.5 shadow-inner ${bg} ${className}`}
    >
      {renderPropSvg(id)}
    </div>
  );
}

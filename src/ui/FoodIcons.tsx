import type { FoodItemId, SnackTypeId } from '../types/game';

export type FoodIconId = FoodItemId | SnackTypeId | 'kopi_tubruk' | string;

interface FoodIconProps {
  id: FoodIconId;
  className?: string;
}

const FOOD_BG_MAP: Record<string, string> = {
  kopi_tubruk: 'bg-[#f4e4d3]',
  teh_manis: 'bg-[#fae9d0]',
  es_teh: 'bg-[#f8ead2]',
  es_jeruk: 'bg-[#fce9cc]',
  wedang_jahe: 'bg-[#f7e1cc]',
  gorengan: 'bg-[#f9ebd0]',
  roti_bakar: 'bg-[#f6e3ce]',
  cilok: 'bg-[#f4e2d3]',
  ketoprak: 'bg-[#f6ead3]',
  nasgor: 'bg-[#fae4ce]',
  ayam_geprek: 'bg-[#f9dfd6]',
  mie_ayam: 'bg-[#faeccd]',
  bakso_kuah: 'bg-[#f6e5d5]',
  bakso_kuah_sapi: 'bg-[#f6e5d5]',
  mie_ayam_bakso: 'bg-[#f8e1cf]',
  kue_lapis_daerah: 'bg-[#f7e4df]',
  bakpia_wingko: 'bg-[#f6e9d2]',
  lumpia_petis: 'bg-[#f8e5d0]',
  es_kelapa_muda: 'bg-[#e3f0e4]',
  es_cincau: 'bg-[#efe6d8]',
};

function renderFoodSvg(id: string) {
  switch (id) {
    case 'kopi_tubruk':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <path d="M26 16c-2-3 2-5 0-8M34 17c-2-3 2-5 0-8" fill="none" stroke="#c2a78f" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M44 28h5a5.5 5.5 0 0 1 0 11h-5" fill="none" stroke="#5e3a20" strokeWidth="4" strokeLinecap="round" />
          <path d="M16 23h29l-3 25a5 5 0 0 1-5 4H24a5 5 0 0 1-5-4z" fill="#fffaf2" stroke="#6b4426" strokeWidth="2" strokeLinejoin="round" />
          <ellipse cx="30.5" cy="25" rx="12" ry="3.4" fill="#3a2011" />
          <path d="M25 24.5c2 1 6 1 9 0" fill="none" stroke="#b88456" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
          <ellipse cx="30.5" cy="54" rx="18" ry="3.5" fill="#d9c6b0" />
        </svg>
      );

    case 'teh_manis':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <path d="M29 16c-2-3 2-5 0-8M36 17c-2-3 2-5 0-8" fill="none" stroke="#cca578" strokeWidth="2" strokeLinecap="round" />
          <path d="M44 29h4a5 5 0 0 1 0 10h-4" fill="none" stroke="#85a6a1" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M19 22h26l-2.5 29h-21z" fill="#eef6f5" stroke="#6b8d8a" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M20.5 28h23l-1.8 21h-19.4z" fill="#d97b28" opacity="0.88" />
          <ellipse cx="32" cy="28" rx="11.2" ry="2.6" fill="#eb9f44" />
          <ellipse cx="32" cy="54" rx="16" ry="3.2" fill="#d9c4ad" />
        </svg>
      );

    case 'es_teh':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          {/* Straw */}
          <path d="M37 22l5-13" stroke="#d94e3f" strokeWidth="3.4" strokeLinecap="round" />
          {/* Tall glass */}
          <path d="M19 18h26l-3 36H22z" fill="#eef7f7" stroke="#5d8c8f" strokeWidth="2" strokeLinejoin="round" />
          <path d="M20.4 25h23.2l-2.4 27H22.8z" fill="#cc6b1d" opacity="0.9" />
          {/* Ice cubes */}
          <rect x="24" y="27" width="7" height="7" rx="1.5" fill="#fff6e8" opacity="0.72" transform="rotate(-12 27.5 30.5)" />
          <rect x="33" y="29" width="7" height="7" rx="1.5" fill="#fff6e8" opacity="0.65" transform="rotate(14 36.5 32.5)" />
          <rect x="28" y="37" width="6.5" height="6.5" rx="1.5" fill="#fff6e8" opacity="0.52" transform="rotate(6 31 40)" />
        </svg>
      );

    case 'es_jeruk':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          {/* Orange slice on rim */}
          <circle cx="42" cy="20" r="8" fill="#f29224" stroke="#a6570c" strokeWidth="1.5" />
          <circle cx="42" cy="20" r="5.5" fill="#ffcf6b" />
          <path d="M26 22l-4-11" stroke="#3c8c58" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M19 20h24l-2.6 34H21.6z" fill="#fff5e0" stroke="#a87639" strokeWidth="2" strokeLinejoin="round" />
          <path d="M20.4 26h21.2l-2.2 26H22.6z" fill="#f59a23" />
          <rect x="24" y="30" width="7" height="7" rx="1.5" fill="#fff6d6" opacity="0.7" transform="rotate(-10 27.5 33.5)" />
          <rect x="32" y="34" width="6.5" height="6.5" rx="1.5" fill="#fff6d6" opacity="0.62" transform="rotate(12 35 37)" />
        </svg>
      );

    case 'wedang_jahe':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <path d="M27 16c-2-3 2-5 0-8M35 16c-2-3 2-5 0-8" fill="none" stroke="#c99363" strokeWidth="2.2" strokeLinecap="round" />
          {/* Cinnamon stick */}
          <rect x="37" y="13" width="4.5" height="16" rx="1.5" fill="#7d4423" transform="rotate(24 39 20)" />
          <path d="M44 28h5a5.5 5.5 0 0 1 0 11h-5" fill="none" stroke="#a85e3d" strokeWidth="4" strokeLinecap="round" />
          <path d="M16 24h29l-3 25a4 4 0 0 1-4 3H23a4 4 0 0 1-4-3z" fill="#c77752" stroke="#6b341d" strokeWidth="2" strokeLinejoin="round" />
          <ellipse cx="30.5" cy="25" rx="12.5" ry="3.4" fill="#d99438" />
          <ellipse cx="26" cy="25.5" rx="4.5" ry="1.8" fill="#f5d58c" />
        </svg>
      );

    case 'gorengan':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <ellipse cx="32" cy="46" rx="22" ry="8" fill="#b88446" stroke="#6e4b1f" strokeWidth="2" />
          <ellipse cx="32" cy="45" rx="18" ry="5.5" fill="#d4a563" />
          {/* Golden fritters stack */}
          <ellipse cx="24" cy="39" rx="9" ry="5.5" fill="#e6a639" stroke="#855110" strokeWidth="1.6" />
          <ellipse cx="39" cy="38" rx="9.5" ry="6" fill="#d68c28" stroke="#7a460b" strokeWidth="1.6" />
          <path d="M23 31c5-7 13-7 18 0 0 5-18 5-18 0z" fill="#f0b643" stroke="#855110" strokeWidth="1.8" />
          {/* Green rawit chili */}
          <path d="M40 45c5-2 9-5 11-10" fill="none" stroke="#3c9148" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'roti_bakar':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <ellipse cx="32" cy="52" rx="21" ry="5" fill="#d9c2ab" />
          {/* Back slice */}
          <path d="M18 18c0-6 28-6 28 0v24H18z" fill="#c98842" stroke="#6e4119" strokeWidth="2" strokeLinejoin="round" />
          {/* Front toasted slice */}
          <path d="M14 25c0-6 30-6 30 0v23H14z" fill="#f0b968" stroke="#7a491c" strokeWidth="2" strokeLinejoin="round" />
          {/* Chocolate drizzle & grated cheese */}
          <path d="M19 31h20M18 37h22" stroke="#5c3119" strokeWidth="3" strokeLinecap="round" />
          <path d="M20 28l4 4M28 27l3 5M36 28l4 4M24 41l5 2M34 40l5 2" stroke="#ffe58c" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );

    case 'cilok':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <ellipse cx="32" cy="51" rx="18" ry="5" fill="#e8d2be" />
          {/* Bamboo skewer */}
          <path d="M16 49L48 15" stroke="#b38246" strokeWidth="3" strokeLinecap="round" />
          {/* Cilok balls */}
          <circle cx="23" cy="41" r="6.5" fill="#e8dfc8" stroke="#756651" strokeWidth="1.6" />
          <circle cx="32" cy="32" r="6.5" fill="#f2ebd7" stroke="#756651" strokeWidth="1.6" />
          <circle cx="41" cy="23" r="6.5" fill="#e8dfc8" stroke="#756651" strokeWidth="1.6" />
          {/* Savory peanut sauce drizzle */}
          <path d="M19 42c4-3 8 2 12-3s7-8 13-11" fill="none" stroke="#8f5324" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'ketoprak':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <ellipse cx="32" cy="44" rx="23" ry="11" fill="#fffaf0" stroke="#7d8f86" strokeWidth="2" />
          <ellipse cx="32" cy="42" rx="17" ry="7.5" fill="#b87635" />
          <rect x="20" y="34" width="9" height="7" rx="1.5" fill="#f5deb3" stroke="#8f632e" strokeWidth="1.2" />
          <rect x="31" y="32" width="10" height="7" rx="1.5" fill="#e39d42" stroke="#855110" strokeWidth="1.2" />
          {/* Crackers */}
          <ellipse cx="22" cy="28" rx="7" ry="5" fill="#f5cf87" stroke="#a6722d" strokeWidth="1.4" transform="rotate(-18 22 28)" />
          <ellipse cx="42" cy="29" rx="7" ry="5" fill="#e8ba6f" stroke="#a6722d" strokeWidth="1.4" transform="rotate(16 42 29)" />
          {/* Kecap swirl */}
          <path d="M23 41c4 3 12 3 18 0" fill="none" stroke="#361c0f" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );

    case 'nasgor':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <ellipse cx="32" cy="45" rx="23" ry="10" fill="#fffaf0" stroke="#7d8f86" strokeWidth="2" />
          {/* Fried rice mound */}
          <path d="M16 42c2-12 30-12 32 0z" fill="#c77634" stroke="#7d4117" strokeWidth="1.6" />
          {/* Sunny-side up egg */}
          <ellipse cx="33" cy="31" rx="10" ry="6.2" fill="#fffdf7" stroke="#b8986b" strokeWidth="1.4" />
          <circle cx="33" cy="30.5" r="4" fill="#f5a623" />
          {/* Cucumber slices */}
          <circle cx="19" cy="41" r="4" fill="#63b567" stroke="#2d6e30" strokeWidth="1.4" />
          <circle cx="45" cy="41" r="4" fill="#63b567" stroke="#2d6e30" strokeWidth="1.4" />
        </svg>
      );

    case 'ayam_geprek':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <ellipse cx="32" cy="46" rx="23" ry="10" fill="#fffaf0" stroke="#7d8f86" strokeWidth="2" />
          {/* White rice scoop */}
          <path d="M16 44c0-9 14-9 14 0z" fill="#f7f4ec" stroke="#c2b9a5" strokeWidth="1.4" />
          {/* Crispy fried chicken */}
          <path d="M27 36c3-9 18-9 21 0 2 6-5 11-12 10-7 0-11-4-9-10z" fill="#c97126" stroke="#6e350d" strokeWidth="1.8" />
          {/* Crushed red sambal bawang */}
          <path d="M31 33c3-2 10-2 12 2-2 4-10 4-12-2z" fill="#d93829" />
          <circle cx="36" cy="33" r="1.4" fill="#ffe1b8" />
          {/* Green basil leaf */}
          <path d="M24 34c-4-4-2-9 3-8 1 4-1 7-3 8z" fill="#4e9e54" />
        </svg>
      );

    case 'mie_ayam':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <path d="M27 16c-2-3 2-5 0-8M36 16c-2-3 2-5 0-8" fill="none" stroke="#c9b497" strokeWidth="2" strokeLinecap="round" />
          {/* Rooster bowl */}
          <path d="M12 31h40c-2 16-8 22-20 22S14 47 12 31z" fill="#fffdf8" stroke="#6b5e54" strokeWidth="2" />
          <path d="M12 31h40" stroke="#c8382e" strokeWidth="3" strokeLinecap="round" />
          <path d="M28 43c2-3 6-3 8 0" fill="none" stroke="#c8382e" strokeWidth="2.2" strokeLinecap="round" />
          {/* Yellow noodles */}
          <path d="M16 30c3-6 29-6 32 0z" fill="#f5cf58" />
          {/* Chicken semur chunks & sawi */}
          <ellipse cx="25" cy="28" rx="6" ry="3.2" fill="#8f4e24" />
          <ellipse cx="38" cy="28" rx="6" ry="3.5" fill="#4d9950" />
          {/* Chopsticks */}
          <path d="M36 27l14-12M40 28l14-9" stroke="#7d5630" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'bakso_kuah':
    case 'bakso_kuah_sapi':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <path d="M25 17c-2-3 2-5 0-8M33 15c-2-3 2-5 0-8M41 18c-2-3 2-5 0-8" fill="none" stroke="#b8a898" strokeWidth="2" strokeLinecap="round" />
          <path d="M12 31h40c-2 16-8 22-20 22S14 47 12 31z" fill="#fffdf8" stroke="#6b5e54" strokeWidth="2" />
          <path d="M12 31h40" stroke="#c8382e" strokeWidth="3" strokeLinecap="round" />
          <path d="M27 44c2-3 8-3 10 0" fill="none" stroke="#c8382e" strokeWidth="2.2" strokeLinecap="round" />
          {/* Golden broth */}
          <ellipse cx="32" cy="30" rx="18" ry="4" fill="#d9b159" />
          {/* Plump beef meatballs */}
          <circle cx="24" cy="28" r="6" fill="#8f7261" stroke="#4f3b30" strokeWidth="1.5" />
          <circle cx="34" cy="26" r="6.5" fill="#7d6150" stroke="#4f3b30" strokeWidth="1.5" />
          <circle cx="42" cy="29" r="5" fill="#8f7261" stroke="#4f3b30" strokeWidth="1.5" />
          {/* Celery green flecks */}
          <circle cx="29" cy="29" r="1.4" fill="#3c9449" />
          <circle cx="38" cy="27" r="1.3" fill="#3c9449" />
        </svg>
      );

    case 'mie_ayam_bakso':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <path d="M26 14c-2-3 2-5 0-8M36 14c-2-3 2-5 0-8" fill="none" stroke="#c2a78f" strokeWidth="2" strokeLinecap="round" />
          <path d="M10 31h44c-2 17-9 23-22 23S12 48 10 31z" fill="#fffdf8" stroke="#6b5e54" strokeWidth="2" />
          <path d="M10 31h44" stroke="#c8382e" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M26 44c3-4 9-4 12 0" fill="none" stroke="#c8382e" strokeWidth="2.4" strokeLinecap="round" />
          {/* Noodles base */}
          <path d="M14 30c3-7 33-7 36 0z" fill="#f5cf58" />
          {/* Chicken + sawi + 2 plump meatballs */}
          <ellipse cx="22" cy="28" rx="6" ry="3.2" fill="#8f4e24" />
          <ellipse cx="42" cy="29" rx="6" ry="3.2" fill="#4d9950" />
          <circle cx="30" cy="24" r="5.5" fill="#826554" stroke="#4a372c" strokeWidth="1.4" />
          <circle cx="39" cy="24" r="5" fill="#8f7261" stroke="#4a372c" strokeWidth="1.4" />
          {/* Chopsticks */}
          <path d="M36 27l16-13M41 28l15-10" stroke="#7d5630" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'kue_lapis_daerah':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <ellipse cx="32" cy="49" rx="20" ry="6" fill="#e6d3bd" />
          <rect x="17" y="21" width="30" height="7" rx="2" fill="#e67387" />
          <rect x="17" y="28" width="30" height="7" fill="#fffaf2" />
          <rect x="17" y="35" width="30" height="7" fill="#63b57d" />
          <rect x="17" y="42" width="30" height="6" rx="2" fill="#f5cf63" />
          <rect x="17" y="21" width="30" height="27" rx="3" fill="none" stroke="#7d5c4c" strokeWidth="1.8" />
        </svg>
      );

    case 'bakpia_wingko':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <ellipse cx="32" cy="49" rx="20" ry="6" fill="#e6d3bd" />
          <ellipse cx="24" cy="40" rx="10" ry="6.5" fill="#f0d3a3" stroke="#8f6331" strokeWidth="1.8" />
          <ellipse cx="40" cy="41" rx="9.5" ry="6" fill="#e0b272" stroke="#855622" strokeWidth="1.8" />
          <ellipse cx="32" cy="31" rx="10.5" ry="6.8" fill="#f7dfa8" stroke="#8f6331" strokeWidth="1.8" />
          <ellipse cx="32" cy="30" rx="5.5" ry="2.6" fill="#c7833e" opacity="0.7" />
        </svg>
      );

    case 'lumpia_petis':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <ellipse cx="32" cy="48" rx="22" ry="7" fill="#e6d3bd" />
          <rect x="14" y="31" width="32" height="10" rx="5" fill="#db963b" stroke="#7a4812" strokeWidth="1.8" transform="rotate(-14 30 36)" />
          <rect x="18" y="38" width="32" height="10" rx="5" fill="#e6a847" stroke="#7a4812" strokeWidth="1.8" transform="rotate(-6 34 43)" />
          {/* Dark petis dipping sauce */}
          <ellipse cx="47" cy="28" rx="6" ry="3.5" fill="#3b2316" stroke="#7a5b48" strokeWidth="1.2" />
        </svg>
      );

    case 'es_kelapa_muda':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <path d="M35 23l6-14" stroke="#d95443" strokeWidth="3.2" strokeLinecap="round" />
          {/* Fresh green young coconut */}
          <ellipse cx="31" cy="36" rx="19" ry="17" fill="#5b9c54" stroke="#2c5928" strokeWidth="2" />
          <ellipse cx="31" cy="23" rx="13" ry="5.5" fill="#f5efe2" stroke="#5b9c54" strokeWidth="2.5" />
          {/* Translucent coconut water & flesh curls */}
          <ellipse cx="31" cy="23" rx="10" ry="3.6" fill="#d9f0ef" />
          <path d="M24 23c3-2 7-1 10 0" fill="none" stroke="#fffdf8" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="26" y="21" width="5" height="5" rx="1" fill="#ffffff" opacity="0.75" transform="rotate(-12 28.5 23.5)" />
          <ellipse cx="31" cy="54" rx="13" ry="3" fill="#b7cbb4" />
        </svg>
      );

    case 'es_cincau':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <path d="M37 22l5-13" stroke="#2f7d4e" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M18 19h28l-3 35H21z" fill="#f2f6f2" stroke="#5b7569" strokeWidth="2" strokeLinejoin="round" />
          {/* Coconut milk & palm sugar base */}
          <path d="M19.8 25h24.4l-2.2 27H22z" fill="#ebe1cb" />
          <path d="M21 41h22l-1 11H22z" fill="#9c5a28" opacity="0.82" />
          {/* Black grass jelly cubes */}
          <rect x="23" y="27" width="8" height="7" rx="1.6" fill="#232b26" transform="rotate(-10 27 30.5)" />
          <rect x="33" y="29" width="8" height="7" rx="1.6" fill="#1e2421" transform="rotate(14 37 32.5)" />
          <rect x="27" y="37" width="8" height="7" rx="1.6" fill="#2a332d" transform="rotate(5 31 40.5)" />
          <rect x="23" y="35" width="5.5" height="5.5" rx="1" fill="#ffffff" opacity="0.65" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          <circle cx="32" cy="32" r="18" fill="#f2d6a2" stroke="#8f632b" strokeWidth="2" />
          <circle cx="32" cy="32" r="11" fill="#e0a448" />
        </svg>
      );
  }
}

export function FoodIcon({ id, className = 'h-12 w-12' }: FoodIconProps) {
  const bg = FOOD_BG_MAP[id] ?? 'bg-[#f6ead8]';
  return (
    <div
      className={`icon-tap-bounce flex shrink-0 items-center justify-center rounded-xl border border-[#1e332b]/10 p-1 shadow-inner ${bg} ${className}`}
    >
      {renderFoodSvg(id)}
    </div>
  );
}

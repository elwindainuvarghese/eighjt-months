export function createEvilEyeSticker(): string {
  return `
    <svg class="svg-sticker evil-eye" viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <filter id="paperShadow" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="1" dy="3" stdDeviation="2.5" flood-color="#4e2631" flood-opacity="0.22"/>
        </filter>
      </defs>
      <g filter="url(#paperShadow)">
        <circle cx="60" cy="60" r="50" fill="#ffffff"/>
        <circle cx="60" cy="60" r="44" fill="#174c9c"/>
        <circle cx="60" cy="60" r="30" fill="#f7f9fc"/>
        <circle cx="60" cy="60" r="19" fill="#4696d8"/>
        <circle cx="60" cy="60" r="9.5" fill="#141926"/>
        <circle cx="55" cy="54" r="3.2" fill="#ffffff" opacity="0.9"/>
      </g>
    </svg>
  `;
}

export function createKissMarkSticker(color = '#c7344d'): string {
  return `
    <svg class="svg-sticker kiss-mark" viewBox="0 0 140 96" aria-hidden="true">
      <g fill="${color}" opacity="0.82">
        <path d="M16 47 C32 23, 54 20, 70 31 C86 20, 108 23, 124 47 C106 42, 87 44, 70 48 C53 44, 34 42, 16 47 Z"/>
        <path d="M20 53 C38 49, 55 52, 70 53 C85 52, 102 49, 120 53 C106 76, 86 83, 70 81 C54 83, 34 76, 20 53 Z"/>
        <path d="M48 34 L50 43 M62 31 L63 44 M78 31 L77 44 M92 34 L90 43 M46 56 L48 72 M62 56 L62 76 M78 56 L78 76 M94 56 L92 72" stroke="#fdf5ea" stroke-width="1.8" stroke-linecap="round" opacity="0.65"/>
      </g>
    </svg>
  `;
}

export function createSatinBowSticker(color = '#d96b88', shade = '#b34362'): string {
  return `
    <svg class="svg-sticker satin-bow" viewBox="0 0 140 100" aria-hidden="true">
      <path d="M68 48 C46 18, 12 20, 18 48 C22 66, 52 58, 68 50 Z" fill="${color}" stroke="${shade}" stroke-width="1.8"/>
      <path d="M72 48 C94 18, 128 20, 122 48 C118 66, 88 58, 72 50 Z" fill="${color}" stroke="${shade}" stroke-width="1.8"/>
      <path d="M64 52 C52 70, 38 84, 30 92 L46 88 L54 94 C58 78, 65 62, 68 54 Z" fill="${color}" stroke="${shade}" stroke-width="1.5"/>
      <path d="M76 52 C88 70, 102 84, 110 92 L94 88 L86 94 C82 78, 75 62, 72 54 Z" fill="${color}" stroke="${shade}" stroke-width="1.5"/>
      <ellipse cx="70" cy="49" rx="10" ry="8.5" fill="${shade}"/>
    </svg>
  `;
}

export function createFingerprintHeartSticker(): string {
  return `
    <svg class="svg-sticker fp-heart" viewBox="0 0 140 130" aria-hidden="true">
      <defs>
        <clipPath id="heartClip">
          <path d="M70 116 C25 86, 12 52, 24 30 C35 12, 58 14, 70 32 C82 14, 105 12, 116 30 C128 52, 115 86, 70 116 Z"/>
        </clipPath>
      </defs>
      <g clip-path="url(#heartClip)">
        <rect x="0" y="0" width="140" height="130" fill="#fae5e3" opacity="0.5"/>
        <g fill="none" stroke="#c82d46" stroke-width="2.3" stroke-dasharray="10 3 5 2" opacity="0.82">
          <ellipse cx="70" cy="64" rx="10" ry="15"/>
          <ellipse cx="70" cy="64" rx="18" ry="25"/>
          <ellipse cx="70" cy="64" rx="26" ry="35"/>
          <ellipse cx="70" cy="64" rx="34" ry="45"/>
          <ellipse cx="70" cy="64" rx="43" ry="56"/>
          <ellipse cx="70" cy="64" rx="52" ry="67"/>
        </g>
      </g>
    </svg>
  `;
}

export function createPenguinsSticker(): string {
  return `
    <svg class="svg-sticker cute-penguins" viewBox="0 0 160 135" aria-hidden="true">
      <!-- White die-cut sticker outline -->
      <rect x="8" y="8" width="144" height="119" rx="24" fill="#fffdf9" stroke="#ebd7c9" stroke-width="1.5"/>
      <!-- Left penguin -->
      <ellipse cx="56" cy="78" rx="24" ry="32" fill="#464b54"/>
      <ellipse cx="58" cy="83" rx="16" ry="23" fill="#ffffff"/>
      <circle cx="52" cy="66" r="2.4" fill="#202226"/>
      <circle cx="64" cy="66" r="2.4" fill="#202226"/>
      <ellipse cx="48" cy="71" rx="3.2" ry="1.8" fill="#ffa3b5"/>
      <ellipse cx="68" cy="71" rx="3.2" ry="1.8" fill="#ffa3b5"/>
      <polygon points="56,68 61,72 56,75 51,72" fill="#f39c4b"/>
      <ellipse cx="46" cy="110" rx="7" ry="3.5" fill="#f39c4b"/>
      <ellipse cx="66" cy="110" rx="7" ry="3.5" fill="#f39c4b"/>
      <!-- Right penguin -->
      <ellipse cx="104" cy="78" rx="24" ry="32" fill="#525863"/>
      <ellipse cx="102" cy="83" rx="16" ry="23" fill="#ffffff"/>
      <circle cx="96" cy="66" r="2.4" fill="#202226"/>
      <circle cx="108" cy="66" r="2.4" fill="#202226"/>
      <ellipse cx="92" cy="71" rx="3.2" ry="1.8" fill="#ffa3b5"/>
      <ellipse cx="112" cy="71" rx="3.2" ry="1.8" fill="#ffa3b5"/>
      <polygon points="104,68 109,72 104,75 99,72" fill="#f39c4b"/>
      <ellipse cx="94" cy="110" rx="7" ry="3.5" fill="#f39c4b"/>
      <ellipse cx="114" cy="110" rx="7" ry="3.5" fill="#f39c4b"/>
      <!-- Tiny floating heart -->
      <path d="M80 39 C74 31, 66 34, 68 41 C70 46, 80 52, 80 52 C80 52, 90 46, 92 41 C94 34, 86 31, 80 39 Z" fill="#e64d6d"/>
    </svg>
  `;
}

export function createDucksSticker(): string {
  return `
    <svg class="svg-sticker cute-ducks" viewBox="0 0 164 136" aria-hidden="true">
      <rect x="6" y="8" width="152" height="120" rx="24" fill="#fffdf9" stroke="#ebd7c9" stroke-width="1.5"/>
      <!-- Umbrellas -->
      <path d="M24 44 C32 22, 68 22, 76 44 Z" fill="#89c9a8" stroke="#456b59" stroke-width="1.6"/>
      <line x1="50" y1="44" x2="50" y2="75" stroke="#5b453a" stroke-width="2"/>
      <path d="M88 44 C96 22, 132 22, 140 44 Z" fill="#f59ab2" stroke="#994b61" stroke-width="1.6"/>
      <line x1="114" y1="44" x2="114" y2="75" stroke="#5b453a" stroke-width="2"/>
      <!-- Little puddles -->
      <ellipse cx="52" cy="114" rx="22" ry="5" fill="#b9e2f5"/>
      <ellipse cx="112" cy="114" rx="22" ry="5" fill="#b9e2f5"/>
      <!-- Duck 1 -->
      <circle cx="52" cy="74" r="14" fill="#ffe173" stroke="#7c5d32" stroke-width="1.5"/>
      <ellipse cx="50" cy="96" rx="16" ry="15" fill="#ffe173" stroke="#7c5d32" stroke-width="1.5"/>
      <circle cx="48" cy="72" r="2" fill="#3a291a"/>
      <circle cx="58" cy="72" r="2" fill="#3a291a"/>
      <ellipse cx="55" cy="77" rx="4.5" ry="2.5" fill="#f49342"/>
      <!-- Duck 2 -->
      <circle cx="112" cy="74" r="14" fill="#ffe173" stroke="#7c5d32" stroke-width="1.5"/>
      <ellipse cx="114" cy="96" rx="16" ry="15" fill="#ffe173" stroke="#7c5d32" stroke-width="1.5"/>
      <circle cx="106" cy="72" r="2" fill="#3a291a"/>
      <circle cx="116" cy="72" r="2" fill="#3a291a"/>
      <ellipse cx="109" cy="77" rx="4.5" ry="2.5" fill="#f49342"/>
    </svg>
  `;
}

export function createBunnySticker(): string {
  return `
    <svg class="svg-sticker cute-bunny" viewBox="0 0 132 132" aria-hidden="true">
      <circle cx="66" cy="68" r="54" fill="#fffdf9" stroke="#ebd7c9" stroke-width="1.5"/>
      <ellipse cx="44" cy="46" rx="10" ry="22" transform="rotate(-24 44 46)" fill="#f3eae1" stroke="#6d584b" stroke-width="1.8"/>
      <ellipse cx="88" cy="46" rx="10" ry="22" transform="rotate(24 88 46)" fill="#f3eae1" stroke="#6d584b" stroke-width="1.8"/>
      <ellipse cx="66" cy="72" rx="28" ry="24" fill="#f9f4ee" stroke="#6d584b" stroke-width="1.8"/>
      <circle cx="56" cy="68" r="2.6" fill="#3b2f2a"/>
      <circle cx="76" cy="68" r="2.6" fill="#3b2f2a"/>
      <ellipse cx="48" cy="74" rx="4.5" ry="2.6" fill="#ff9eb5"/>
      <ellipse cx="84" cy="74" rx="4.5" ry="2.6" fill="#ff9eb5"/>
      <ellipse cx="66" cy="74" rx="3" ry="2" fill="#e58199"/>
      <path d="M62 78 Q66 82 70 78" fill="none" stroke="#6d584b" stroke-width="1.6" stroke-linecap="round"/>
      <!-- Little pink flowers around bunny -->
      <circle cx="38" cy="98" r="7" fill="#ffa8c0"/>
      <circle cx="38" cy="98" r="2.5" fill="#ffe688"/>
      <circle cx="94" cy="96" r="8" fill="#ffb8cc"/>
      <circle cx="94" cy="96" r="2.8" fill="#ffe688"/>
    </svg>
  `;
}

export function createWaxSealFooterSvg(): string {
  return `
    <svg class="footer-wax-seal" viewBox="0 0 100 100" aria-hidden="true">
      <path d="M50 8 C61 6, 70 11, 78 17 C86 23, 93 33, 92 46 C94 59, 87 72, 78 81 C69 89, 58 93, 47 91 C34 92, 22 85, 14 75 C7 64, 7 50, 10 38 C12 24, 23 14, 35 10 C40 8, 45 9, 50 8 Z" fill="#a81c37"/>
      <circle cx="50" cy="50" r="30" fill="#c72848" stroke="#7e1127" stroke-width="2.5"/>
      <path d="M50 66 C34 55, 30 41, 37 34 C43 29, 49 33, 50 38 C51 33, 57 29, 63 34 C70 41, 66 55, 50 66 Z" fill="#f7cfd7"/>
    </svg>
  `;
}

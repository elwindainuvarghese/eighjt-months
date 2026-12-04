import {
  LETTER_CHAPTERS,
  LETTER_SUBTITLE,
  LETTER_TITLE,
  POEM_STANZAS,
  POEM_SUBTITLE,
  POEM_TITLE,
  type LetterChapter,
  type LetterParagraph,
} from './letterData';
import {
  createBunnySticker,
  createDucksSticker,
  createEvilEyeSticker,
  createFingerprintHeartSticker,
  createKissMarkSticker,
  createPenguinsSticker,
  createSatinBowSticker,
  createWaxSealFooterSvg,
} from './stickers';

type StickerId = NonNullable<LetterChapter['stickerLeft']>;

function renderStickerHtml(id: StickerId, tiltDeg: number, withTape = true): string {
  const tapeClass = withTape ? ' washi-pin' : '';
  const style = `style="transform: rotate(${tiltDeg}deg)"`;

  switch (id) {
    case 'bears':
      return `<div class="sticker-item has-png${tapeClass}" ${style} data-sticker="bears" title="Click for a warm hug!">
        <img src="/assets/cute-bears-hug.png" alt="Cute hugging bears" />
      </div>`;
    case 'sakura':
      return `<div class="sticker-item has-png multiply-blend${tapeClass}" ${style} data-sticker="sakura" title="Click for cherry blossoms!">
        <img src="/assets/sakura-bouquet.png" alt="Pink roses, tulips, and cherry blossoms" />
      </div>`;
    case 'red-string':
      return `<div class="sticker-item has-png multiply-blend${tapeClass}" ${style} data-sticker="red-string" title="Our red string of fate">
        <img src="/assets/red-string-hands.png" alt="Pinky promise connected by red string of fate" />
      </div>`;
    case 'aurora':
      return '';
    case 'evileye':
      return `<div class="sticker-item" ${style} data-sticker="evileye" title="Always protecting us">
        ${createEvilEyeSticker()}
      </div>`;
    case 'penguins':
      return `<div class="sticker-item${tapeClass}" ${style} data-sticker="penguins" title="Cozy together">
        ${createPenguinsSticker()}
      </div>`;
    case 'ducks':
      return `<div class="sticker-item${tapeClass}" ${style} data-sticker="ducks" title="Through every rain together">
        ${createDucksSticker()}
      </div>`;
    case 'kiss':
      return `<div class="sticker-item" ${style} data-sticker="kiss" title="Mwah!">
        ${createKissMarkSticker()}
      </div>`;
    case 'bunny':
      return `<div class="sticker-item${tapeClass}" ${style} data-sticker="bunny" title="Sweetest angel">
        ${createBunnySticker()}
      </div>`;
  }
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderParagraph(p: LetterParagraph): string {
  let content = escapeHtml(p.text).replace(/\n/g, '<br />');
  if (p.inlineBoldPhrase) {
    const escapedPhrase = escapeHtml(p.inlineBoldPhrase);
    content = content.replace(
      escapedPhrase,
      `<strong class="inline-highlight">${escapedPhrase}</strong>`
    );
  }

  switch (p.kind) {
    case 'lead-bold':
      return `<p class="p-lead-bold">${content}</p>`;
    case 'cutout-bold':
      return `<p class="p-cutout-bold">${content}</p>`;
    case 'short-echo':
      return `<p class="p-short-echo">${content}</p>`;
    case 'quote-block':
      return `<blockquote class="p-quote-block">${content}</blockquote>`;
    case 'sign-off-kiss':
      return `<p class="p-signoff-kiss">${content}</p>`;
    case 'sign-off-bold':
      return `<p class="p-signoff-bold">${content}</p>`;
    case 'sign-off-multiline':
      return `<p class="p-signoff-name">${content}</p>`;
    default:
      return `<p class="p-normal">${content}</p>`;
  }
}

function renderPoemSection(): string {
  const stanzasHtml = POEM_STANZAS.map((stanza) => {
    const cls = [
      'poem-stanza',
      stanza.bold ? 'poem-stanza-bold' : '',
      stanza.highlightEndHeart ? 'poem-stanza-finale' : '',
      stanza.spacing === 'closing' ? 'poem-stanza-signoff' : '',
    ]
      .filter(Boolean)
      .join(' ');
    const lines = stanza.lines.map((line) => escapeHtml(line)).join('<br />');
    return `<p class="${cls}">${lines}</p>`;
  }).join('\n');

  return `
    <section class="letter-section poem-section-wrap" id="sec-poem" data-mood="dreams">
      <div class="poem-keepsake-card">
        <div class="poem-header">
          <span class="poem-star-tag">✨ Written Under The Stars ✨</span>
          <h2 class="poem-title">${escapeHtml(POEM_TITLE)}</h2>
          <p class="poem-subtitle">${escapeHtml(POEM_SUBTITLE)}</p>
        </div>
        <div class="poem-stanzas">
          ${stanzasHtml}
        </div>
      </div>

      <div class="footer-seal-row" style="margin-top: 32px;">
        <div class="sticker-item" data-sticker="footer-seal" title="Sealed with all my love">
          ${createWaxSealFooterSvg()}
        </div>
        <button type="button" id="btn-kiss-back" class="kiss-back-btn">
          <span>Send a Kiss Back to Elwin</span>
          <span>💋</span>
        </button>
        <div id="kiss-feedback" class="kiss-feedback" aria-live="polite"></div>
      </div>
    </section>
  `;
}

export function spawnFloatingDomHearts(x: number, y: number, count = 6): void {
  const glyphs = ['❤️', '💖', '🌸', '💋', '✨'];
  for (let i = 0; i < count; i++) {
    const el = document.createElement('span');
    el.className = 'floating-pop-heart';
    el.textContent = glyphs[(Math.random() * glyphs.length) | 0];
    el.style.left = `${x + (Math.random() - 0.5) * 64}px`;
    el.style.top = `${y + (Math.random() - 0.5) * 26}px`;
    el.style.animationDelay = `${i * 0.05}s`;
    document.body.appendChild(el);
    window.setTimeout(() => el.remove(), 1600);
  }
}

export function renderScrapbookLetter(
  container: HTMLElement,
  callbacks: {
    onStickerClick: () => void;
    onKissBack: () => void;
  }
): void {
  const headerHtml = `
    <header class="collage-header">
      <div class="collage-top-row">
        <div class="tag-memories">
          <span>memories</span>
          <span class="mini-bow">${createSatinBowSticker('#e38aa2', '#b9516f')}</span>
        </div>

        <div class="badge-december">December</div>

        <div class="vintage-plate">
          <span class="plate-top">APR • 2026 — DEC • 2026</span>
          <span class="plate-main">8 MONTHS OF US</span>
          <span class="plate-sub">THESE MEMORIES MAKE ME SMILE</span>
        </div>
      </div>

      <div class="hero-emblem-cluster">
        <div class="hero-fp-wrap sticker-item" data-sticker="fingerprint" title="Forever intertwined">
          ${createFingerprintHeartSticker()}
          <div class="hero-sun-moon-strips">
            <span class="paper-strip s1">“You are my sun,</span>
            <span class="paper-strip s2">my moon,</span>
            <span class="paper-strip s3">and all of my stars.”</span>
          </div>
        </div>
      </div>

      <h1 class="letter-main-title">${escapeHtml(LETTER_TITLE)}</h1>
      <p class="letter-main-subtitle">${escapeHtml(LETTER_SUBTITLE)}</p>
    </header>
  `;

  const chaptersHtml = LETTER_CHAPTERS.map((chapter) => {
    const signOffParagraphs = chapter.paragraphs.filter(
      (p) =>
        p.kind === 'sign-off-kiss' ||
        p.kind === 'sign-off-bold' ||
        p.kind === 'sign-off-multiline'
    );
    const bodyParagraphs = chapter.paragraphs.filter(
      (p) =>
        p.kind !== 'sign-off-kiss' &&
        p.kind !== 'sign-off-bold' &&
        p.kind !== 'sign-off-multiline'
    );

    const dividerHtml =
      chapter.kraftBadge || chapter.cutoutQuote
        ? `<div class="section-scrap-divider">
            ${chapter.kraftBadge ? `<span class="kraft-tag">${escapeHtml(chapter.kraftBadge)}</span>` : '<span></span>'}
            ${chapter.cutoutQuote ? `<span class="cutout-quote-pill">${escapeHtml(chapter.cutoutQuote)}</span>` : ''}
          </div>`
        : '';

    const headingHtml = chapter.sectionHeading
      ? `<h3 class="chapter-subheading">${escapeHtml(chapter.sectionHeading)}</h3>`
      : '';

    const stickers: string[] = [];
    if (chapter.stickerLeft) {
      const s = renderStickerHtml(chapter.stickerLeft, -3.5);
      if (s) stickers.push(s);
    }
    if (chapter.stickerRight) {
      const s = renderStickerHtml(chapter.stickerRight, 3.2);
      if (s) stickers.push(s);
    }

    const polaroidHtml = chapter.polaroidNote
      ? `<figure class="polaroid-card">
          ${
            chapter.mood === 'dreams'
              ? `<img class="polaroid-img" src="/assets/dreams-aurora.png" alt="Northern lights over snowy mountains and quiet shoreline" />`
              : `<div style="padding: 14px 12px; background: linear-gradient(135deg, #fdf3e8, #fbe2ea); border-radius: 2px; margin-bottom: 10px; display: flex; align-items: center; justify-content: center; gap: 12px;">
                  <span style="font-size: 2rem;">💻❤️</span>
                  <span style="font-family: 'Courier Prime', monospace; font-size: 0.92rem; color: #7e2239;">SELECT * FROM heart WHERE name = 'Cianna';</span>
                </div>`
          }
          <figcaption>
            <div class="polaroid-meta">
              <span class="polaroid-title">${escapeHtml(chapter.polaroidNote.title)}</span>
              <span class="polaroid-date">${escapeHtml(chapter.polaroidNote.dateTag)}</span>
            </div>
            <p class="polaroid-caption">${escapeHtml(chapter.polaroidNote.caption)}</p>
          </figcaption>
        </figure>`
      : '';

    const signOffHtml =
      signOffParagraphs.length > 0
        ? `<div class="signoff-block">
            <div class="sticker-cluster" style="margin-bottom: 10px;">
              <div class="sticker-item" style="transform: rotate(-6deg)" data-sticker="kiss-left">
                ${createKissMarkSticker('#c7344d')}
              </div>
              <div class="sticker-item" style="transform: rotate(3deg)" data-sticker="bow-signoff">
                ${createSatinBowSticker('#c72848', '#8f1731')}
              </div>
              <div class="sticker-item" style="transform: rotate(7deg)" data-sticker="kiss-right">
                ${createKissMarkSticker('#e05d76')}
              </div>
            </div>
            ${signOffParagraphs.map(renderParagraph).join('\n')}
          </div>`
        : '';

    const splitIdx = Math.min(Math.ceil(bodyParagraphs.length / 2), bodyParagraphs.length);
    const firstHalf = bodyParagraphs.slice(0, splitIdx).map(renderParagraph).join('\n');
    const secondHalf = bodyParagraphs.slice(splitIdx).map(renderParagraph).join('\n');

    const midDecorHtml =
      stickers.length > 0 || polaroidHtml
        ? `${polaroidHtml}${stickers.length > 0 ? `<div class="sticker-cluster">${stickers.join('')}</div>` : ''}`
        : '';

    return `
      <section class="letter-section" id="${chapter.id}" data-mood="${chapter.mood}">
        ${dividerHtml}
        ${headingHtml}
        ${firstHalf}
        ${midDecorHtml}
        ${secondHalf}
        ${signOffHtml}
      </section>
    `;
  });

  container.innerHTML = headerHtml + chaptersHtml.join('\n') + renderPoemSection();

  container.querySelectorAll<HTMLElement>('.sticker-item').forEach((el) => {
    el.addEventListener('click', (e) => {
      spawnFloatingDomHearts(e.clientX, e.clientY, 6);
      callbacks.onStickerClick();
    });
  });

  const kissBtn = container.querySelector<HTMLButtonElement>('#btn-kiss-back');
  const kissFeedback = container.querySelector<HTMLElement>('#kiss-feedback');
  let kissCount = 0;
  const kissMessages = [
    'Received with my whole heart, baby! ❤️',
    'Mwah!! Another kiss caught by your idiot Elwin 😭💋',
    'Sun and back, beyond all the stars! ✨❤️',
    'You make every day feel like home, Cianna 🏡💕',
  ];

  kissBtn?.addEventListener('click', (e) => {
    kissCount++;
    const rect = kissBtn.getBoundingClientRect();
    const cx = e.clientX || rect.left + rect.width / 2;
    const cy = e.clientY || rect.top;
    spawnFloatingDomHearts(cx, cy, 12);
    callbacks.onKissBack();
    if (kissFeedback) {
      kissFeedback.textContent = `${kissMessages[(kissCount - 1) % kissMessages.length]} (${kissCount} ${kissCount === 1 ? 'kiss' : 'kisses'} sent)`;
    }
  });
}

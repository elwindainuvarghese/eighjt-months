import './styles/main.css';
import { RomanticAudioEngine } from './audio/ambientAudio';
import { renderScrapbookLetter } from './letter/renderLetter';
import { RomanticHomeScene, type LetterMood } from './scene/homeScene';

const canvas = document.getElementById('scene-canvas') as HTMLCanvasElement;
const overlayOutside = document.getElementById('overlay-outside') as HTMLElement;
const overlayInside = document.getElementById('overlay-inside') as HTMLElement;
const letterStage = document.getElementById('letter-stage') as HTMLElement;
const letterScrollArea = document.getElementById('letter-scroll-area') as HTMLElement;
const scrapbookLetter = document.getElementById('scrapbook-letter') as HTMLElement;

const btnEnterHome = document.getElementById('btn-enter-home') as HTMLButtonElement;
const btnOpenLetter = document.getElementById('btn-open-letter') as HTMLButtonElement;
const btnHomeReturn = document.getElementById('btn-home-return') as HTMLButtonElement;
const btnAudio = document.getElementById('btn-audio') as HTMLButtonElement;
const audioIcon = document.getElementById('audio-icon') as HTMLElement;
const audioLabel = document.getElementById('audio-label') as HTMLElement;
const chapterDots = Array.from(document.querySelectorAll<HTMLButtonElement>('.chapter-dot'));

const audioEngine = new RomanticAudioEngine((playing) => {
  btnAudio.setAttribute('aria-pressed', String(playing));
  btnAudio.classList.toggle('active-audio', playing);
  audioIcon.textContent = playing ? '🎶' : '🎵';
  audioLabel.textContent = playing ? 'Crazy For You ♪' : 'Play Song';
});

// Try gentle fade-in immediately; if browser blocks unmuted autoplay, start cleanly on first tap/click
void audioEngine.tryAutoStart();

const handleFirstInteraction = (e: Event): void => {
  window.removeEventListener('pointerdown', handleFirstInteraction, true);
  window.removeEventListener('keydown', handleFirstInteraction, true);
  if (e.target instanceof Element && e.target.closest('#btn-audio')) {
    return;
  }
  void audioEngine.startOnGesture(0.54);
};
window.addEventListener('pointerdown', handleFirstInteraction, { capture: true });
window.addEventListener('keydown', handleFirstInteraction, { capture: true });

const homeScene = new RomanticHomeScene(canvas, {
  onDoorClicked: () => triggerEnterHome(),
  onSealClicked: () => triggerOpenLetter(),
  onStageReached: (stage) => {
    if (stage === 'inside') {
      overlayInside.classList.add('active');
    } else if (stage === 'letter') {
      showLetterStage();
    }
  },
});

function triggerEnterHome(): void {
  overlayOutside.classList.remove('active');
  void audioEngine.startOnGesture(0.54);
  audioEngine.playDoorChime();
  homeScene.enterHome();
}

function triggerOpenLetter(): void {
  overlayInside.classList.remove('active');
  void audioEngine.startOnGesture(0.76);
  audioEngine.playSealSparkle();
  homeScene.openSeal();
}

function showLetterStage(): void {
  letterStage.classList.add('active');
  letterStage.setAttribute('aria-hidden', 'false');
  btnHomeReturn.classList.remove('hidden');
  audioEngine.setSceneVolume(0.76, 1800);
  letterScrollArea.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
}

function returnToHome(): void {
  letterStage.classList.remove('active');
  letterStage.setAttribute('aria-hidden', 'true');
  overlayInside.classList.remove('active');
  btnHomeReturn.classList.add('hidden');
  audioEngine.setSceneVolume(0.54, 1500);
  homeScene.returnOutside();
  window.setTimeout(() => {
    overlayOutside.classList.add('active');
  }, 280);
}

// Render full scrapbook love letter
renderScrapbookLetter(scrapbookLetter, {
  onStickerClick: () => {
    audioEngine.playChime(698.46);
    homeScene.spawnAmbientHearts();
  },
  onKissBack: () => {
    audioEngine.playSealSparkle();
    homeScene.spawnAmbientHearts();
  },
});

// Wire primary buttons
btnEnterHome.addEventListener('click', () => {
  triggerEnterHome();
});

btnOpenLetter.addEventListener('click', () => {
  triggerOpenLetter();
});

btnHomeReturn.addEventListener('click', () => {
  returnToHome();
});

btnAudio.addEventListener('click', (e) => {
  e.stopPropagation();
  void audioEngine.toggle();
});

// Chapter rail jump navigation
chapterDots.forEach((dot) => {
  dot.addEventListener('click', () => {
    const targetId = dot.dataset.target;
    if (!targetId) return;
    const section = document.getElementById(targetId);
    section?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

// Sync active chapter dot + 3D sky aurora mood with scroll position
const sectionObserver = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        const el = entry.target as HTMLElement;
        const mood = el.dataset.mood as LetterMood | undefined;
        if (mood) {
          homeScene.setMood(mood);
        }
        chapterDots.forEach((d) => {
          d.classList.toggle('active', d.dataset.target === el.id);
        });
      }
    }
  },
  {
    root: letterScrollArea,
    threshold: 0.25,
    rootMargin: '-15% 0px -45% 0px',
  }
);

document.querySelectorAll('.letter-section').forEach((sec) => {
  sectionObserver.observe(sec);
});

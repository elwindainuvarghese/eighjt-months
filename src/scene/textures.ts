import * as THREE from 'three';

/**
 * Generates a soft radial glow texture for fireflies, candle flames, and bokeh sparks.
 */
export function createGlowTexture(innerColor = '#fff7e8', outerColor = 'rgba(255, 190, 120, 0)'): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.28, innerColor);
  grad.addColorStop(0.65, 'rgba(255, 190, 150, 0.25)');
  grad.addColorStop(1, outerColor);

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a delicate pink sakura cherry blossom petal texture.
 */
export function createPetalTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.translate(size / 2, size / 2);
  const grad = ctx.createRadialGradient(0, 10, 4, 0, -4, 48);
  grad.addColorStop(0, '#ffd4e0');
  grad.addColorStop(0.65, '#ff9ebb');
  grad.addColorStop(1, '#f4729a');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, 40);
  ctx.bezierCurveTo(-36, 18, -38, -26, -12, -40);
  ctx.lineTo(0, -28);
  ctx.lineTo(12, -40);
  ctx.bezierCurveTo(38, -26, 36, 18, 0, 40);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a tiny soft heart sprite for magical seal bursts & ambient romantic embers.
 */
export function createHeartParticleTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.translate(size / 2, size / 2 + 6);
  const grad = ctx.createRadialGradient(0, -6, 2, 0, 0, 48);
  grad.addColorStop(0, '#ff85a2');
  grad.addColorStop(0.6, '#e63963');
  grad.addColorStop(1, '#b81d44');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, 28);
  ctx.bezierCurveTo(-46, 0, -44, -40, -18, -40);
  ctx.bezierCurveTo(-4, -40, 0, -26, 0, -20);
  ctx.bezierCurveTo(0, -26, 4, -40, 18, -40);
  ctx.bezierCurveTo(44, -40, 46, 0, 0, 28);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a warm cottage plaster + stone speck texture.
 */
export function createPlasterTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f2e4d5';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 2200; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const alpha = Math.random() * 0.05;
    ctx.fillStyle = Math.random() > 0.5 ? `rgba(165, 130, 105, ${alpha})` : `rgba(255, 250, 244, ${alpha})`;
    ctx.fillRect(x, y, 2 + Math.random() * 4, 2 + Math.random() * 3);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a warm timber shingle texture for the cottage roof.
 */
export function createRoofShingleTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#4c2c38';
  ctx.fillRect(0, 0, size, size);

  const rows = 8;
  const cols = 6;
  const rowH = size / rows;
  const colW = size / cols;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (colW * 0.5);
    for (let c = -1; c <= cols; c++) {
      const shade = 0.88 + Math.random() * 0.24;
      const rr = Math.min(255, Math.floor(82 * shade));
      const gg = Math.min(255, Math.floor(46 * shade));
      const bb = Math.min(255, Math.floor(58 * shade));
      ctx.fillStyle = `rgb(${rr}, ${gg}, ${bb})`;
      ctx.fillRect(c * colW + offset + 1, r * rowH + 1, colW - 2, rowH - 2);
      ctx.fillStyle = 'rgba(20, 8, 12, 0.35)';
      ctx.fillRect(c * colW + offset, (r + 1) * rowH - 2, colW, 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates warm wood grain texture for the cottage door, porch, and writing desk.
 */
export function createWoodTexture(baseHex = '#6c4230', streakHex = '#4b2a1d'): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = streakHex;
  for (let i = 0; i < 60; i++) {
    ctx.globalAlpha = 0.12 + Math.random() * 0.16;
    ctx.lineWidth = 1 + Math.random() * 2.5;
    const x = Math.random() * size;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + (Math.random() - 0.5) * 16, size * 0.33, x + (Math.random() - 0.5) * 16, size * 0.66, x + (Math.random() - 0.5) * 10, size);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates the romantic envelope front texture with cursive "To My Cianna" & subtle heart watermarks.
 */
export function createEnvelopeTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 360;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const bgGrad = ctx.createLinearGradient(0, 0, w, h);
  bgGrad.addColorStop(0, '#fdf5ea');
  bgGrad.addColorStop(1, '#f4e4d0');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = 'rgba(212, 74, 102, 0.08)';
  for (let i = 0; i < 18; i++) {
    const hx = (i * 97) % w;
    const hy = (i * 71) % h;
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(((i % 5) - 2) * 0.25);
    ctx.scale(0.35, 0.35);
    ctx.beginPath();
    ctx.moveTo(0, 20);
    ctx.bezierCurveTo(-32, 0, -30, -28, -12, -28);
    ctx.bezierCurveTo(-2, -28, 0, -18, 0, -14);
    ctx.bezierCurveTo(0, -18, 2, -28, 12, -28);
    ctx.bezierCurveTo(30, -28, 32, 0, 0, 20);
    ctx.fill();
    ctx.restore();
  }

  ctx.strokeStyle = 'rgba(175, 58, 82, 0.32)';
  ctx.lineWidth = 3;
  ctx.strokeRect(18, 18, w - 36, h - 36);

  ctx.fillStyle = '#d96b86';
  ctx.fillRect(w - 94, 34, 56, 68);
  ctx.fillStyle = '#fff8f2';
  ctx.fillRect(w - 90, 38, 48, 60);
  ctx.fillStyle = '#c93b5b';
  ctx.font = 'bold 26px serif';
  ctx.textAlign = 'center';
  ctx.fillText('♥', w - 66, 72);
  ctx.font = '10px monospace';
  ctx.fillStyle = '#6c3844';
  ctx.fillText('8 MOS', w - 66, 90);

  ctx.fillStyle = '#4a232d';
  ctx.font = 'italic 600 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('To My Cianna,', w / 2, h / 2 + 28);

  ctx.fillStyle = '#8b4658';
  ctx.font = '17px Georgia, serif';
  ctx.fillText('My Wife • My Angel • My Home', w / 2, h / 2 + 60);

  ctx.fillStyle = '#a36877';
  ctx.font = '13px monospace';
  ctx.fillText('DECEMBER 2026  •  FROM ELWIN', w / 2, h - 42);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates the rising parchment letter card texture inside the 3D envelope.
 */
export function createLetterCardTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 640;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#fff9f0';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(202, 134, 150, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, w - 48, h - 48);

  ctx.fillStyle = '#b63151';
  ctx.font = 'italic bold 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Happy 8 Months, Baby ♥', w / 2, 110);

  ctx.fillStyle = '#613c46';
  ctx.font = '18px Georgia, serif';
  const lines = [
    '“You are my sun, my moon,',
    'and all of my stars.”',
    '',
    'To my Cianna,',
    'my favourite person,',
    'my angel, my home...',
  ];
  lines.forEach((line, i) => {
    ctx.fillText(line, w / 2, 195 + i * 38);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a warm watercolor heart painting texture for the framed wall art inside the cottage.
 */
export function createWallArtTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 300;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#fcf2e3';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(182, 82, 102, 0.35)';
  ctx.lineWidth = 3;
  ctx.strokeRect(18, 18, w - 36, h - 36);

  const grad = ctx.createRadialGradient(w / 2, h / 2 - 12, 8, w / 2, h / 2, 74);
  grad.addColorStop(0, '#e85b7c');
  grad.addColorStop(1, '#b62444');
  ctx.fillStyle = grad;
  ctx.save();
  ctx.translate(w / 2, h / 2 + 4);
  ctx.beginPath();
  ctx.moveTo(0, 48);
  ctx.bezierCurveTo(-76, 4, -72, -56, -28, -56);
  ctx.bezierCurveTo(-6, -56, 0, -34, 0, -24);
  ctx.bezierCurveTo(0, -34, 6, -56, 28, -56);
  ctx.bezierCurveTo(72, -56, 76, 4, 0, 48);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = '#6c3442';
  ctx.font = 'italic 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('home is you', w / 2, h - 42);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

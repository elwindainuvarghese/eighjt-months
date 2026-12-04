import * as THREE from 'three';
import {
  createEnvelopeTexture,
  createGlowTexture,
  createHeartParticleTexture,
  createLetterCardTexture,
  createPetalTexture,
  createPlasterTexture,
  createRoofShingleTexture,
  createWallArtTexture,
  createWoodTexture,
} from './textures';

export type SceneStage = 'outside' | 'entering' | 'inside' | 'opening-seal' | 'letter';
export type LetterMood = 'hearth' | 'care' | 'college' | 'strength' | 'dreams' | 'closing';

interface ParticleItem {
  sprite: THREE.Sprite;
  vx: number;
  vy: number;
  vz: number;
  phase: number;
  baseOpacity: number;
}

export class RomanticHomeScene {
  private canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;

  private clock = new THREE.Clock();
  private stage: SceneStage = 'outside';
  private stageTimer = 0;
  private targetAuroraOpacity = 0.28;
  private currentAuroraOpacity = 0.28;

  // Interactive camera & parallax
  private mouseNorm = new THREE.Vector2(0, 0);
  private targetParallax = new THREE.Vector2(0, 0);
  private dragOffset = new THREE.Vector2(0, 0);
  private isDragging = false;
  private dragStart = new THREE.Vector2(0, 0);
  private camPosCurrent = new THREE.Vector3(0.4, 2.3, 14.2);
  private camLookCurrent = new THREE.Vector3(0, 3.65, -0.5);

  // Raycaster targets
  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private doorHitbox!: THREE.Mesh;
  private sealHitbox!: THREE.Mesh;
  private hoveredTarget: 'door' | 'seal' | null = null;

  // Animated 3D groups
  private doorPivot!: THREE.Group;
  private porchLanternPivot!: THREE.Group;
  private porchLight!: THREE.PointLight;
  private hearthLight!: THREE.PointLight;
  private hearthFlameSprites: THREE.Sprite[] = [];
  private candleFlames: THREE.Sprite[] = [];
  private envelopeGroup!: THREE.Group;
  private flapPivot!: THREE.Group;
  private waxSealGroup!: THREE.Group;
  private letterCardMesh!: THREE.Mesh;

  // Sky & particles
  private auroraUniforms!: { uTime: { value: number }; uOpacity: { value: number } };
  private starMaterial!: THREE.ShaderMaterial;
  private petals: ParticleItem[] = [];
  private fireflies: ParticleItem[] = [];
  private smokeWisps: ParticleItem[] = [];
  private burstHearts: ParticleItem[] = [];
  private glowTex: THREE.CanvasTexture;
  private heartTex: THREE.CanvasTexture;

  // Callbacks
  private onDoorClicked?: () => void;
  private onSealClicked?: () => void;
  private onStageReached?: (stage: SceneStage) => void;
  private rafId = 0;

  constructor(
    canvas: HTMLCanvasElement,
    callbacks: {
      onDoorClicked?: () => void;
      onSealClicked?: () => void;
      onStageReached?: (stage: SceneStage) => void;
    }
  ) {
    this.canvas = canvas;
    this.onDoorClicked = callbacks.onDoorClicked;
    this.onSealClicked = callbacks.onSealClicked;
    this.onStageReached = callbacks.onStageReached;

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2('#1d1326', 0.021);

    this.camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 160);
    this.camera.position.copy(this.camPosCurrent);
    this.camera.lookAt(this.camLookCurrent);

    this.glowTex = createGlowTexture();
    this.heartTex = createHeartParticleTexture();

    this.buildLighting();
    this.buildSkyAndAurora();
    this.buildTerrainAndPath();
    this.buildCottageExteriorAndInterior();
    this.buildSakuraTreeAndGarden();
    this.buildWritingDeskAndEnvelope();
    this.buildAtmosphericParticles();

    this.bindEvents();
    this.animate();
  }

  public setMood(mood: LetterMood): void {
    switch (mood) {
      case 'hearth':
      case 'care':
        this.targetAuroraOpacity = 0.25;
        break;
      case 'college':
        this.targetAuroraOpacity = 0.42;
        break;
      case 'strength':
        this.targetAuroraOpacity = 0.55;
        break;
      case 'dreams':
        this.targetAuroraOpacity = 1.0;
        break;
      case 'closing':
        this.targetAuroraOpacity = 0.78;
        break;
    }
  }

  public enterHome(): void {
    if (this.stage !== 'outside') return;
    this.stage = 'entering';
    this.stageTimer = 0;
    this.dragOffset.set(0, 0);
  }

  public openSeal(): void {
    if (this.stage !== 'inside') return;
    this.stage = 'opening-seal';
    this.stageTimer = 0;
    this.spawnHeartBurst(new THREE.Vector3(0, 1.32, -2.5), 26);
  }

  public returnOutside(): void {
    this.stage = 'outside';
    this.stageTimer = 0;
    this.doorPivot.rotation.y = 0;
    this.flapPivot.rotation.x = 0;
    this.waxSealGroup.visible = true;
    this.waxSealGroup.scale.set(1, 1, 1);
    this.letterCardMesh.position.y = 0.02;
    this.targetAuroraOpacity = 0.28;
  }

  public spawnAmbientHearts(): void {
    const origin =
      this.stage === 'outside'
        ? new THREE.Vector3(0, 2.2, 2.2)
        : new THREE.Vector3((Math.random() - 0.5) * 1.4, 1.4, -2.4);
    this.spawnHeartBurst(origin, 18);
  }

  private buildLighting(): void {
    const hemi = new THREE.HemisphereLight('#c4a3d9', '#2b1b26', 0.85);
    this.scene.add(hemi);

    // Soft cool moonlight / twilight rim
    const moonDir = new THREE.DirectionalLight('#b7c9ff', 0.9);
    moonDir.position.set(-9, 13, 10);
    moonDir.castShadow = true;
    moonDir.shadow.mapSize.set(1024, 1024);
    moonDir.shadow.camera.near = 2;
    moonDir.shadow.camera.far = 35;
    moonDir.shadow.camera.left = -10;
    moonDir.shadow.camera.right = 10;
    moonDir.shadow.camera.top = 10;
    moonDir.shadow.camera.bottom = -10;
    this.scene.add(moonDir);

    // Subtle rose-gold sunset kiss on the front facade
    const warmFill = new THREE.DirectionalLight('#ffb997', 0.55);
    warmFill.position.set(7, 5, 11);
    this.scene.add(warmFill);
  }

  private buildSkyAndAurora(): void {
    // Sky Dome
    const skyGeo = new THREE.SphereGeometry(95, 32, 24);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {},
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        varying vec3 vWorldPos;
        void main() {
          float h = normalize(vWorldPos).y;
          vec3 zenith = vec3(0.06, 0.04, 0.14);
          vec3 mid = vec3(0.19, 0.10, 0.24);
          vec3 horizon = vec3(0.45, 0.20, 0.30);
          vec3 col = mix(horizon, mid, smoothstep(-0.05, 0.28, h));
          col = mix(col, zenith, smoothstep(0.25, 0.85, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.scene.add(new THREE.Mesh(skyGeo, skyMat));

    // Twinkling starfield
    const starCount = 520;
    const starPos = new Float32Array(starCount * 3);
    const starSize = new Float32Array(starCount);
    const starPhase = new Float32Array(starCount);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.44 + 0.08;
      const r = 72;
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi) + 4;
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      starSize[i] = 1.6 + Math.random() * 2.8;
      starPhase[i] = Math.random() * Math.PI * 2;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('aSize', new THREE.BufferAttribute(starSize, 1));
    starGeo.setAttribute('aPhase', new THREE.BufferAttribute(starPhase, 1));

    this.starMaterial = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
      },
      vertexShader: `
        attribute float aSize;
        attribute float aPhase;
        varying float vAlpha;
        uniform float uTime;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = aSize * (220.0 / -mv.z);
          vAlpha = 0.45 + 0.55 * sin(uTime * 1.6 + aPhase);
        }
      `,
      fragmentShader: `
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          float mask = smoothstep(0.5, 0.06, d);
          gl_FragColor = vec4(1.0, 0.94, 0.88, mask * vAlpha);
        }
      `,
    });
    this.scene.add(new THREE.Points(starGeo, this.starMaterial));

    // Glowing Crescent/Full Moon subtle halo in upper left sky
    const moonSpriteMat = new THREE.SpriteMaterial({
      map: this.glowTex,
      color: '#ffe8d6',
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
    });
    const moonSprite = new THREE.Sprite(moonSpriteMat);
    moonSprite.position.set(-18, 17, -42);
    moonSprite.scale.set(9, 9, 1);
    this.scene.add(moonSprite);

    const moonDisc = new THREE.Mesh(
      new THREE.CircleGeometry(1.45, 32),
      new THREE.MeshBasicMaterial({ color: '#fff7ea' })
    );
    moonDisc.position.set(-18, 17, -42.5);
    this.scene.add(moonDisc);

    // Northern Lights (Aurora Borealis) Ribbon Curtain in background sky
    this.auroraUniforms = {
      uTime: { value: 0 },
      uOpacity: { value: this.currentAuroraOpacity },
    };
    const auroraGeo = new THREE.PlaneGeometry(76, 20, 96, 16);
    const auroraMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: this.auroraUniforms,
      vertexShader: `
        varying vec2 vUv;
        uniform float uTime;
        void main() {
          vUv = uv;
          vec3 p = position;
          float wave = sin(p.x * 0.14 + uTime * 0.55) * 2.2 + cos(p.x * 0.26 - uTime * 0.35) * 1.2;
          p.z += wave;
          p.y += sin(p.x * 0.1 + uTime * 0.3) * 0.8;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform float uTime;
        uniform float uOpacity;
        void main() {
          float verticalFade = sin(vUv.y * 3.14159) * smoothstep(0.0, 0.35, vUv.y);
          float edgeFade = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x);
          float streaks = 0.55 + 0.45 * sin(vUv.x * 26.0 + uTime * 0.9 + sin(vUv.x * 7.0) * 2.0);
          float shimmer = 0.6 + 0.4 * cos(vUv.x * 13.0 - uTime * 0.7);
          vec3 emerald = vec3(0.28, 0.95, 0.68);
          vec3 rose = vec3(0.95, 0.45, 0.72);
          vec3 violet = vec3(0.55, 0.38, 0.95);
          vec3 col = mix(emerald, rose, smoothstep(0.35, 0.95, vUv.y));
          col = mix(col, violet, 0.25 * sin(vUv.x * 5.0 + uTime * 0.4) + 0.25);
          float alpha = verticalFade * edgeFade * streaks * shimmer * 0.42 * uOpacity;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    const auroraMesh = new THREE.Mesh(auroraGeo, auroraMat);
    auroraMesh.position.set(2, 16.5, -36);
    auroraMesh.rotation.x = 0.22;
    this.scene.add(auroraMesh);

    // Distant soft mountain silhouettes
    const mountainMat = new THREE.MeshStandardMaterial({
      color: '#1f152a',
      roughness: 0.95,
      metalness: 0.0,
    });
    const mountainPositions = [
      { x: -24, z: -32, r: 12, h: 10 },
      { x: -10, z: -34, r: 14, h: 12 },
      { x: 6, z: -35, r: 15, h: 11.5 },
      { x: 22, z: -31, r: 13, h: 9.5 },
    ];
    mountainPositions.forEach((m) => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(m.r, m.h, 7), mountainMat);
      cone.position.set(m.x, m.h * 0.42 - 1.2, m.z);
      cone.rotation.y = m.x * 0.3;
      this.scene.add(cone);
    });
  }

  private buildTerrainAndPath(): void {
    // Rolling meadow hill
    const groundGeo = new THREE.CircleGeometry(46, 64);
    groundGeo.rotateX(-Math.PI / 2);
    const pos = groundGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const dist = Math.hypot(x, z);
      // Keep cottage footprint flat around origin
      const flatBlend = THREE.MathUtils.smoothstep(dist, 4.5, 16);
      const hill = (Math.sin(x * 0.14) * 0.65 + Math.cos(z * 0.16) * 0.55) * flatBlend;
      pos.setY(i, hill - 0.02);
    }
    groundGeo.computeVertexNormals();

    const groundMat = new THREE.MeshStandardMaterial({
      color: '#25332d',
      roughness: 0.95,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.receiveShadow = true;
    this.scene.add(ground);

    // Warm stone path winding from foreground to the cottage steps
    const stoneMat = new THREE.MeshStandardMaterial({
      color: '#8f7d75',
      roughness: 0.88,
    });
    const stones = [
      { x: 0.0, z: 2.8, sx: 0.95, sz: 0.55 },
      { x: -0.18, z: 3.7, sx: 0.78, sz: 0.5 },
      { x: 0.22, z: 4.55, sx: 0.82, sz: 0.52 },
      { x: -0.1, z: 5.45, sx: 0.85, sz: 0.52 },
      { x: 0.25, z: 6.35, sx: 0.75, sz: 0.48 },
      { x: -0.15, z: 7.25, sx: 0.8, sz: 0.5 },
      { x: 0.18, z: 8.15, sx: 0.84, sz: 0.52 },
      { x: 0.0, z: 9.05, sx: 0.78, sz: 0.48 },
    ];
    stones.forEach((s, i) => {
      const stone = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.09, 7), stoneMat);
      stone.scale.set(s.sx, 1, s.sz);
      stone.position.set(s.x, 0.03, s.z);
      stone.rotation.y = i * 0.6;
      stone.receiveShadow = true;
      this.scene.add(stone);
    });
  }

  private buildCottageExteriorAndInterior(): void {
    const cottage = new THREE.Group();
    this.scene.add(cottage);

    const plasterTex = createPlasterTexture();
    const shingleTex = createRoofShingleTexture();
    const woodTex = createWoodTexture('#693f2e', '#462619');
    const darkWoodTex = createWoodTexture('#4c2c1f', '#2f1910');

    const wallMat = new THREE.MeshStandardMaterial({
      map: plasterTex,
      roughness: 0.85,
    });
    const interiorWallMat = new THREE.MeshStandardMaterial({
      color: '#e8d0b8',
      roughness: 0.9,
    });
    const roofMat = new THREE.MeshStandardMaterial({
      map: shingleTex,
      roughness: 0.82,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      map: darkWoodTex,
      roughness: 0.78,
    });
    const doorWoodMat = new THREE.MeshStandardMaterial({
      map: woodTex,
      roughness: 0.65,
    });
    const stoneBaseMat = new THREE.MeshStandardMaterial({
      color: '#736560',
      roughness: 0.92,
    });

    // Cottage footprint: X in [-3.1, 3.1], Z in [-4.8, 0.8]
    // Front wall sits at Z = 0.8 with a doorway cutout (X in [-0.72, 0.72], Y in [0.35, 2.55])
    // Stone foundation plinth
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.42, 5.8), stoneBaseMat);
    plinth.position.set(0, 0.18, -2.0);
    plinth.receiveShadow = true;
    plinth.castShadow = true;
    cottage.add(plinth);

    // Interior warm hardwood floor
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(6.0, 5.4),
      new THREE.MeshStandardMaterial({ map: darkWoodTex, roughness: 0.72 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0.4, -2.0);
    floor.receiveShadow = true;
    cottage.add(floor);

    // Cozy rug inside
    const rug = new THREE.Mesh(
      new THREE.CircleGeometry(1.75, 36),
      new THREE.MeshStandardMaterial({ color: '#8f394e', roughness: 0.95 })
    );
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(0, 0.41, -2.1);
    rug.receiveShadow = true;
    cottage.add(rug);

    // Left wall, Right wall, Back wall
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.2, 5.6), wallMat);
    leftWall.position.set(-3.0, 1.95, -2.0);
    leftWall.castShadow = true;
    leftWall.receiveShadow = true;
    cottage.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.2, 5.6), wallMat);
    rightWall.position.set(3.0, 1.95, -2.0);
    rightWall.castShadow = true;
    rightWall.receiveShadow = true;
    cottage.add(rightWall);

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(6.2, 3.2, 0.28), wallMat);
    backWall.position.set(0, 1.95, -4.7);
    backWall.receiveShadow = true;
    cottage.add(backWall);

    // Interior cozy wainscoting / back accent
    const backInner = new THREE.Mesh(new THREE.PlaneGeometry(5.7, 3.0), interiorWallMat);
    backInner.position.set(0, 1.9, -4.54);
    backInner.receiveShadow = true;
    cottage.add(backInner);

    // Framed little heart art on back wall inside the cottage
    const artFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 1.1, 0.06),
      new THREE.MeshStandardMaterial({ color: '#b48a54', metalness: 0.45, roughness: 0.4 })
    );
    artFrame.position.set(-1.35, 2.25, -4.5);
    cottage.add(artFrame);
    const artCanvas = new THREE.Mesh(
      new THREE.PlaneGeometry(0.78, 0.92),
      new THREE.MeshStandardMaterial({ map: createWallArtTexture(), roughness: 0.8 })
    );
    artCanvas.position.set(-1.35, 2.25, -4.46);
    cottage.add(artCanvas);

    // Front wall built around the central doorway (left pier, right pier, lintel above door)
    const frontLeft = new THREE.Mesh(new THREE.BoxGeometry(2.38, 3.2, 0.3), wallMat);
    frontLeft.position.set(-1.91, 1.95, 0.72);
    frontLeft.castShadow = true;
    frontLeft.receiveShadow = true;
    cottage.add(frontLeft);

    const frontRight = new THREE.Mesh(new THREE.BoxGeometry(2.38, 3.2, 0.3), wallMat);
    frontRight.position.set(1.91, 1.95, 0.72);
    frontRight.castShadow = true;
    frontRight.receiveShadow = true;
    cottage.add(frontRight);

    const frontTop = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.0, 0.3), wallMat);
    frontTop.position.set(0, 3.05, 0.72);
    frontTop.castShadow = true;
    cottage.add(frontTop);

    // Timber framing beams on front facade
    const beamH = new THREE.Mesh(new THREE.BoxGeometry(6.32, 0.16, 0.34), trimMat);
    beamH.position.set(0, 3.52, 0.72);
    cottage.add(beamH);

    [-3.04, -0.78, 0.78, 3.04].forEach((bx) => {
      const beamV = new THREE.Mesh(new THREE.BoxGeometry(0.15, 3.16, 0.34), trimMat);
      beamV.position.set(bx, 1.95, 0.72);
      cottage.add(beamV);
    });

    // Gable front & back triangle walls
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-3.14, 0);
    gableShape.lineTo(3.14, 0);
    gableShape.lineTo(0, 2.45);
    gableShape.closePath();

    const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.28, bevelEnabled: false });
    const frontGable = new THREE.Mesh(gableGeo, wallMat);
    frontGable.position.set(0, 3.55, 0.58);
    frontGable.castShadow = true;
    cottage.add(frontGable);

    const backGable = new THREE.Mesh(gableGeo, wallMat);
    backGable.position.set(0, 3.55, -4.84);
    cottage.add(backGable);

    // Pitched Roof Panels (left & right slopes)
    const roofSlopeLen = 4.15;
    const roofDepth = 6.5;
    const roofLeft = new THREE.Mesh(new THREE.BoxGeometry(roofSlopeLen, 0.22, roofDepth), roofMat);
    roofLeft.position.set(-1.75, 4.7, -2.02);
    roofLeft.rotation.z = 0.66;
    roofLeft.castShadow = true;
    roofLeft.receiveShadow = true;
    cottage.add(roofLeft);

    const roofRight = new THREE.Mesh(new THREE.BoxGeometry(roofSlopeLen, 0.22, roofDepth), roofMat);
    roofRight.position.set(1.75, 4.7, -2.02);
    roofRight.rotation.z = -0.66;
    roofRight.castShadow = true;
    roofRight.receiveShadow = true;
    cottage.add(roofRight);

    // Stone Chimney on the right side
    const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.85, 2.7, 0.85), stoneBaseMat);
    chimney.position.set(1.9, 5.2, -3.1);
    chimney.castShadow = true;
    cottage.add(chimney);

    const chimneyCap = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.14, 1.02), trimMat);
    chimneyCap.position.set(1.9, 6.58, -3.1);
    cottage.add(chimneyCap);

    // Glowing Attic Round Window in front gable
    const atticGlowMat = new THREE.MeshStandardMaterial({
      color: '#ffdca8',
      emissive: '#ffaa55',
      emissiveIntensity: 1.6,
    });
    const atticWindow = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 24), atticGlowMat);
    atticWindow.rotation.x = Math.PI / 2;
    atticWindow.position.set(0, 4.45, 0.85);
    cottage.add(atticWindow);

    const atticRing = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.06, 10, 24), trimMat);
    atticRing.position.set(0, 4.45, 0.89);
    cottage.add(atticRing);

    // Two Glowing Front Windows with wooden flower boxes & pink tulips
    [-1.92, 1.92].forEach((wx) => {
      const winFrame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.24, 0.14), trimMat);
      winFrame.position.set(wx, 1.98, 0.85);
      cottage.add(winFrame);

      const winGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 1.04), atticGlowMat);
      winGlass.position.set(wx, 1.98, 0.93);
      cottage.add(winGlass);

      // Mullion crossbars
      const barV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.08, 0.05), trimMat);
      barV.position.set(wx, 1.98, 0.94);
      cottage.add(barV);
      const barH = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.06, 0.05), trimMat);
      barH.position.set(wx, 1.98, 0.94);
      cottage.add(barH);

      // Flower box under window
      const box = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.24, 0.34), trimMat);
      box.position.set(wx, 1.28, 1.0);
      cottage.add(box);

      // Little pink tulips in the window box
      const tulipMat = new THREE.MeshStandardMaterial({ color: '#ff7fa6', roughness: 0.6 });
      const leafMat = new THREE.MeshStandardMaterial({ color: '#456f49', roughness: 0.8 });
      for (let t = -2; t <= 2; t++) {
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.22, 6), leafMat);
        stem.position.set(wx + t * 0.22, 1.48, 1.02);
        cottage.add(stem);
        const bud = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), tulipMat);
        bud.scale.set(0.85, 1.25, 0.85);
        bud.position.set(wx + t * 0.22, 1.62, 1.02);
        cottage.add(bud);
      }
    });

    // Front Porch & Steps
    const porchDeck = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.22, 1.55), trimMat);
    porchDeck.position.set(0, 0.3, 1.55);
    porchDeck.receiveShadow = true;
    cottage.add(porchDeck);

    const step1 = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.16, 0.45), stoneBaseMat);
    step1.position.set(0, 0.12, 2.45);
    step1.receiveShadow = true;
    cottage.add(step1);

    // Porch Roof Overhang & Columns
    const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.16, 1.75), roofMat);
    porchRoof.position.set(0, 2.95, 1.58);
    porchRoof.rotation.x = 0.22;
    porchRoof.castShadow = true;
    cottage.add(porchRoof);

    [-1.15, 1.15].forEach((px) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 2.48, 10), trimMat);
      post.position.set(px, 1.62, 2.18);
      post.castShadow = true;
      cottage.add(post);
    });

    // Swinging Porch Lantern
    this.porchLanternPivot = new THREE.Group();
    this.porchLanternPivot.position.set(0.92, 2.75, 1.95);
    cottage.add(this.porchLanternPivot);

    const chain = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, 0.38, 6),
      new THREE.MeshStandardMaterial({ color: '#3b2b27', metalness: 0.7 })
    );
    chain.position.y = -0.19;
    this.porchLanternPivot.add(chain);

    const lanternGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.09, 0.24, 8),
      new THREE.MeshStandardMaterial({
        color: '#ffe3a8',
        emissive: '#ff9d3b',
        emissiveIntensity: 2.2,
      })
    );
    lanternGlass.position.y = -0.48;
    this.porchLanternPivot.add(lanternGlass);

    const lanternCap = new THREE.Mesh(
      new THREE.ConeGeometry(0.15, 0.12, 8),
      new THREE.MeshStandardMaterial({ color: '#3b2b27', metalness: 0.6 })
    );
    lanternCap.position.y = -0.34;
    this.porchLanternPivot.add(lanternCap);

    this.porchLight = new THREE.PointLight('#ffab5c', 3.4, 9.5, 1.6);
    this.porchLight.position.set(0, -0.52, 0.1);
    this.porchLanternPivot.add(this.porchLight);

    // THE REAL PIVOTING FRONT DOOR
    this.doorPivot = new THREE.Group();
    this.doorPivot.position.set(-0.7, 0.4, 0.72); // Left hinge edge
    cottage.add(this.doorPivot);

    const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.15, 0.12), doorWoodMat);
    doorPanel.position.set(0.7, 1.075, 0);
    doorPanel.castShadow = true;
    doorPanel.receiveShadow = true;
    this.doorPivot.add(doorPanel);

    // Brass doorknob
    const knob = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 16, 16),
      new THREE.MeshStandardMaterial({ color: '#f1c268', metalness: 0.85, roughness: 0.25 })
    );
    knob.position.set(1.22, 1.02, 0.09);
    this.doorPivot.add(knob);

    // Romantic crimson-rose heart wreath hung on the door
    const wreath = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.055, 10, 24),
      new THREE.MeshStandardMaterial({ color: '#b8324f', roughness: 0.65 })
    );
    wreath.position.set(0.7, 1.48, 0.09);
    this.doorPivot.add(wreath);

    const wreathBow = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 10, 10),
      new THREE.MeshStandardMaterial({ color: '#ff8da8', roughness: 0.45 })
    );
    wreathBow.position.set(0.7, 1.24, 0.11);
    this.doorPivot.add(wreathBow);

    // Invisible larger raycast hitbox over the door
    this.doorHitbox = new THREE.Mesh(
      new THREE.BoxGeometry(1.65, 2.4, 0.4),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    this.doorHitbox.position.set(0.7, 1.15, 0.1);
    this.doorPivot.add(this.doorHitbox);

    // COZY INTERIOR FIREPLACE / HEARTH on right interior wall
    const hearthStone = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.65, 1.45), stoneBaseMat);
    hearthStone.position.set(2.55, 1.22, -2.55);
    cottage.add(hearthStone);

    const fireBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.35, 0.68, 0.82),
      new THREE.MeshBasicMaterial({ color: '#24100b' })
    );
    fireBox.position.set(2.3, 0.78, -2.55);
    cottage.add(fireBox);

    this.hearthLight = new THREE.PointLight('#ff8236', 4.5, 9.5, 1.5);
    this.hearthLight.position.set(1.85, 1.15, -2.55);
    cottage.add(this.hearthLight);

    for (let f = 0; f < 4; f++) {
      const flame = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: this.glowTex,
          color: f % 2 === 0 ? '#ff9d42' : '#ff5f38',
          transparent: true,
          opacity: 0.85,
          blending: THREE.AdditiveBlending,
        })
      );
      flame.position.set(2.15, 0.72 + f * 0.08, -2.55 + (f - 1.5) * 0.14);
      flame.scale.set(0.45, 0.65, 1);
      cottage.add(flame);
      this.hearthFlameSprites.push(flame);
    }
  }

  private buildSakuraTreeAndGarden(): void {
    const treeGroup = new THREE.Group();
    treeGroup.position.set(-4.3, 0, -0.6);
    this.scene.add(treeGroup);

    const barkMat = new THREE.MeshStandardMaterial({ color: '#4c322c', roughness: 0.92 });
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.38, 2.7, 10), barkMat);
    trunk.position.y = 1.35;
    trunk.rotation.z = -0.08;
    trunk.castShadow = true;
    treeGroup.add(trunk);

    const branch1 = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.19, 2.1, 8), barkMat);
    branch1.position.set(0.65, 2.8, 0.25);
    branch1.rotation.z = -0.65;
    branch1.rotation.x = 0.22;
    treeGroup.add(branch1);

    const branch2 = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 1.9, 8), barkMat);
    branch2.position.set(-0.55, 2.9, -0.2);
    branch2.rotation.z = 0.55;
    treeGroup.add(branch2);

    // Layered sakura blossom canopies
    const canopyCoords = [
      { x: 0.0, y: 3.7, z: 0.0, r: 1.45, c: '#ffb8cd' },
      { x: 1.25, y: 3.4, z: 0.45, r: 1.15, c: '#ff9ebb' },
      { x: -1.0, y: 3.55, z: -0.25, r: 1.15, c: '#ffc9d9' },
      { x: 0.4, y: 4.35, z: -0.35, r: 1.1, c: '#ffd6e3' },
      { x: -0.4, y: 3.15, z: 0.75, r: 0.9, c: '#ffa9c3' },
    ];
    canopyCoords.forEach((cc) => {
      const puff = new THREE.Mesh(
        new THREE.IcosahedronGeometry(cc.r, 1),
        new THREE.MeshStandardMaterial({
          color: cc.c,
          roughness: 0.85,
          emissive: '#591b31',
          emissiveIntensity: 0.22,
        })
      );
      puff.position.set(cc.x, cc.y, cc.z);
      puff.scale.y = 0.76;
      puff.castShadow = true;
      treeGroup.add(puff);
    });

    // Rose bushes flanking porch steps
    const bushMat = new THREE.MeshStandardMaterial({ color: '#2b4a33', roughness: 0.9 });
    const roseMat = new THREE.MeshStandardMaterial({ color: '#e64c73', roughness: 0.6 });
    [-1.75, 1.75].forEach((bx) => {
      const bush = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 10), bushMat);
      bush.position.set(bx, 0.42, 1.65);
      bush.scale.set(1.2, 0.8, 1.1);
      this.scene.add(bush);

      for (let r = 0; r < 6; r++) {
        const rose = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), roseMat);
        rose.position.set(
          bx + Math.cos(r * 1.1) * 0.35,
          0.62 + (r % 2) * 0.14,
          1.65 + Math.sin(r * 1.3) * 0.32
        );
        this.scene.add(rose);
      }
    });
  }

  private buildWritingDeskAndEnvelope(): void {
    const woodTex = createWoodTexture('#5e3727', '#3a1f14');
    const deskMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.6 });

    // Oak desk inside the cottage (at Z = -2.55)
    const deskGroup = new THREE.Group();
    deskGroup.position.set(0, 0.4, -2.55);
    this.scene.add(deskGroup);

    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.1, 1.25), deskMat);
    deskTop.position.y = 0.82;
    deskTop.receiveShadow = true;
    deskTop.castShadow = true;
    deskGroup.add(deskTop);

    [
      [-0.95, -0.48],
      [0.95, -0.48],
      [-0.95, 0.48],
      [0.95, 0.48],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.82, 0.1), deskMat);
      leg.position.set(lx, 0.41, lz);
      deskGroup.add(leg);
    });

    // Warm desk spotlight so the envelope glows invitingly
    const deskSpot = new THREE.PointLight('#ffd29c', 2.6, 5.5, 1.6);
    deskSpot.position.set(0, 1.85, 0.2);
    deskGroup.add(deskSpot);

    // Pair of romantic taper candles on the desk
    const candleMat = new THREE.MeshStandardMaterial({ color: '#fff4e3', roughness: 0.55 });
    const holderMat = new THREE.MeshStandardMaterial({ color: '#d4a359', metalness: 0.75, roughness: 0.3 });
    [-0.82, 0.84].forEach((cx, idx) => {
      const cz = idx === 0 ? -0.25 : -0.32;
      const holder = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.06, 16), holderMat);
      holder.position.set(cx, 0.9, cz);
      deskGroup.add(holder);

      const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.042, 0.28, 12), candleMat);
      candle.position.set(cx, 1.06, cz);
      deskGroup.add(candle);

      const flame = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: this.glowTex,
          color: '#ffb454',
          transparent: true,
          opacity: 0.95,
          blending: THREE.AdditiveBlending,
        })
      );
      flame.position.set(cx, 1.26, cz);
      flame.scale.set(0.22, 0.32, 1);
      deskGroup.add(flame);
      this.candleFlames.push(flame);
    });

    // Small vase with cherry blossom sprig on left back of desk
    const vase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.1, 0.24, 14),
      new THREE.MeshStandardMaterial({ color: '#e6c5cc', roughness: 0.25, metalness: 0.1 })
    );
    vase.position.set(-0.62, 0.99, -0.38);
    deskGroup.add(vase);

    const sprigBranch = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.018, 0.42, 6),
      new THREE.MeshStandardMaterial({ color: '#4d3028' })
    );
    sprigBranch.position.set(-0.6, 1.18, -0.38);
    sprigBranch.rotation.z = -0.22;
    deskGroup.add(sprigBranch);

    const blossomMat = new THREE.MeshStandardMaterial({ color: '#ffadc4', roughness: 0.65 });
    [
      [-0.56, 1.33, -0.36],
      [-0.65, 1.28, -0.33],
      [-0.52, 1.24, -0.41],
      [-0.6, 1.39, -0.4],
    ].forEach(([bx, by, bz]) => {
      const fl = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), blossomMat);
      fl.position.set(bx, by, bz);
      deskGroup.add(fl);
    });

    // Subtle glowing crimson red string of fate curving across the desk
    const stringCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.75, 0.88, 0.35),
      new THREE.Vector3(-0.35, 0.885, 0.26),
      new THREE.Vector3(0.0, 0.88, 0.34),
      new THREE.Vector3(0.45, 0.885, 0.22),
      new THREE.Vector3(0.85, 0.88, 0.32),
    ]);
    const stringGeo = new THREE.TubeGeometry(stringCurve, 32, 0.008, 6, false);
    const stringMat = new THREE.MeshStandardMaterial({
      color: '#d42043',
      emissive: '#8c122a',
      emissiveIntensity: 0.5,
      roughness: 0.4,
    });
    deskGroup.add(new THREE.Mesh(stringGeo, stringMat));

    // THE 3D SEALED ENVELOPE & RISING LETTER CARD
    this.envelopeGroup = new THREE.Group();
    this.envelopeGroup.position.set(0, 0.91, 0.06);
    this.envelopeGroup.rotation.x = -Math.PI / 2 + 0.24; // Tilted slightly upward toward Cianna!
    deskGroup.add(this.envelopeGroup);

    const envTex = createEnvelopeTexture();
    const envMat = new THREE.MeshStandardMaterial({ map: envTex, roughness: 0.72 });
    const envBackMat = new THREE.MeshStandardMaterial({ color: '#f5e7d6', roughness: 0.78 });

    // Envelope pocket body
    const envBody = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.58, 0.028), envMat);
    envBody.castShadow = true;
    this.envelopeGroup.add(envBody);

    // Letter card tucked inside (slides out along +Y when opened)
    const cardTex = createLetterCardTexture();
    this.letterCardMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.78, 0.94),
      new THREE.MeshStandardMaterial({ map: cardTex, roughness: 0.7, side: THREE.DoubleSide })
    );
    this.letterCardMesh.position.set(0, 0.02, 0.017);
    this.envelopeGroup.add(this.letterCardMesh);

    // Top triangular flap hinged at top edge (y = +0.29)
    this.flapPivot = new THREE.Group();
    this.flapPivot.position.set(0, 0.29, 0.018);
    this.envelopeGroup.add(this.flapPivot);

    const flapShape = new THREE.Shape();
    flapShape.moveTo(-0.43, 0);
    flapShape.lineTo(0.43, 0);
    flapShape.lineTo(0, -0.32);
    flapShape.closePath();

    const flapMesh = new THREE.Mesh(
      new THREE.ShapeGeometry(flapShape),
      envBackMat
    );
    flapMesh.material.side = THREE.DoubleSide;
    this.flapPivot.add(flapMesh);

    // 3D Crimson Heart Wax Seal
    this.waxSealGroup = new THREE.Group();
    this.waxSealGroup.position.set(0, -0.25, 0.026);
    this.flapPivot.add(this.waxSealGroup);

    const waxMat = new THREE.MeshStandardMaterial({
      color: '#b81d3a',
      emissive: '#590817',
      emissiveIntensity: 0.45,
      roughness: 0.32,
      metalness: 0.15,
    });
    const sealDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.094, 0.028, 24), waxMat);
    sealDisc.rotation.x = Math.PI / 2;
    this.waxSealGroup.add(sealDisc);

    const sealHeart = new THREE.Mesh(
      new THREE.SphereGeometry(0.042, 12, 12),
      new THREE.MeshStandardMaterial({ color: '#e6395e', emissive: '#94112e', roughness: 0.3 })
    );
    sealHeart.position.z = 0.016;
    sealHeart.scale.set(1.1, 0.95, 0.55);
    this.waxSealGroup.add(sealHeart);

    // Hitbox for clicking the envelope / wax seal
    this.sealHitbox = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.85, 0.35),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    this.envelopeGroup.add(this.sealHitbox);
  }

  private buildAtmosphericParticles(): void {
    const petalTex = createPetalTexture();

    // Drifting sakura petals
    for (let i = 0; i < 42; i++) {
      const mat = new THREE.SpriteMaterial({
        map: petalTex,
        transparent: true,
        opacity: 0.82,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.position.set(
        (Math.random() - 0.5) * 14,
        0.6 + Math.random() * 6.5,
        (Math.random() - 0.5) * 12 + 1.5
      );
      const s = 0.12 + Math.random() * 0.12;
      sprite.scale.set(s, s, 1);
      this.scene.add(sprite);
      this.petals.push({
        sprite,
        vx: 0.18 + Math.random() * 0.25,
        vy: -(0.22 + Math.random() * 0.26),
        vz: (Math.random() - 0.5) * 0.18,
        phase: Math.random() * Math.PI * 2,
        baseOpacity: 0.82,
      });
    }

    // Warm golden fireflies / candlelight motes
    for (let i = 0; i < 36; i++) {
      const mat = new THREE.SpriteMaterial({
        map: this.glowTex,
        color: i % 3 === 0 ? '#ffc7d9' : '#ffd27d',
        transparent: true,
        opacity: 0.75,
        blending: THREE.AdditiveBlending,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.position.set(
        (Math.random() - 0.5) * 12,
        0.5 + Math.random() * 3.8,
        (Math.random() - 0.5) * 11
      );
      const s = 0.14 + Math.random() * 0.18;
      sprite.scale.set(s, s, 1);
      this.scene.add(sprite);
      this.fireflies.push({
        sprite,
        vx: (Math.random() - 0.5) * 0.2,
        vy: (Math.random() - 0.5) * 0.15,
        vz: (Math.random() - 0.5) * 0.2,
        phase: Math.random() * Math.PI * 2,
        baseOpacity: 0.75,
      });
    }

    // Gentle chimney smoke wisps
    for (let i = 0; i < 10; i++) {
      const mat = new THREE.SpriteMaterial({
        map: this.glowTex,
        color: '#e5d4e2',
        transparent: true,
        opacity: 0.25,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.position.set(1.9, 6.75 + i * 0.45, -3.1);
      const s = 0.4 + i * 0.12;
      sprite.scale.set(s, s, 1);
      this.scene.add(sprite);
      this.smokeWisps.push({
        sprite,
        vx: 0.15,
        vy: 0.45,
        vz: -0.08,
        phase: i * 0.65,
        baseOpacity: 0.24,
      });
    }
  }

  private spawnHeartBurst(origin: THREE.Vector3, count: number): void {
    for (let i = 0; i < count; i++) {
      const mat = new THREE.SpriteMaterial({
        map: this.heartTex,
        color: i % 2 === 0 ? '#ff6b8f' : '#ffb3c6',
        transparent: true,
        opacity: 0.95,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.position.copy(origin);
      const s = 0.11 + Math.random() * 0.12;
      sprite.scale.set(s, s, 1);
      this.scene.add(sprite);
      this.burstHearts.push({
        sprite,
        vx: (Math.random() - 0.5) * 1.4,
        vy: 0.65 + Math.random() * 1.25,
        vz: (Math.random() - 0.5) * 1.1,
        phase: 0,
        baseOpacity: 1.0,
      });
    }
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.handleResize);
    this.canvas.addEventListener('pointermove', this.handlePointerMove);
    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointerup', this.handlePointerUp);
    this.canvas.addEventListener('click', this.handleClick);
  }

  private handleResize = (): void => {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  };

  private handlePointerMove = (e: PointerEvent): void => {
    this.mouseNorm.x = (e.clientX / window.innerWidth) * 2 - 1;
    this.mouseNorm.y = -((e.clientY / window.innerHeight) * 2 - 1);

    if (this.isDragging && this.stage === 'outside') {
      const dx = (e.clientX - this.dragStart.x) / window.innerWidth;
      const dy = (e.clientY - this.dragStart.y) / window.innerHeight;
      this.dragOffset.x = THREE.MathUtils.clamp(this.dragOffset.x - dx * 2.8, -2.4, 2.4);
      this.dragOffset.y = THREE.MathUtils.clamp(this.dragOffset.y + dy * 1.4, -0.45, 0.9);
      this.dragStart.set(e.clientX, e.clientY);
    }

    // Raycast hover cursor hint
    this.pointer.set(this.mouseNorm.x, this.mouseNorm.y);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    if (this.stage === 'outside') {
      const hits = this.raycaster.intersectObject(this.doorHitbox, false);
      this.hoveredTarget = hits.length > 0 ? 'door' : null;
    } else if (this.stage === 'inside') {
      const hits = this.raycaster.intersectObject(this.sealHitbox, false);
      this.hoveredTarget = hits.length > 0 ? 'seal' : null;
    } else {
      this.hoveredTarget = null;
    }
    this.canvas.style.cursor = this.hoveredTarget ? 'pointer' : this.isDragging ? 'grabbing' : 'default';
  };

  private handlePointerDown = (e: PointerEvent): void => {
    if (this.stage === 'outside') {
      this.isDragging = true;
      this.dragStart.set(e.clientX, e.clientY);
    }
  };

  private handlePointerUp = (): void => {
    this.isDragging = false;
  };

  private handleClick = (e: MouseEvent): void => {
    this.pointer.set((e.clientX / window.innerWidth) * 2 - 1, -((e.clientY / window.innerHeight) * 2 - 1));
    this.raycaster.setFromCamera(this.pointer, this.camera);

    if (this.stage === 'outside') {
      const hits = this.raycaster.intersectObject(this.doorHitbox, false);
      if (hits.length > 0) {
        this.onDoorClicked?.();
      }
    } else if (this.stage === 'inside') {
      const hits = this.raycaster.intersectObject(this.sealHitbox, false);
      if (hits.length > 0) {
        this.onSealClicked?.();
      }
    }
  };

  private animate = (): void => {
    this.rafId = requestAnimationFrame(this.animate);
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;

    // Smooth Aurora intensity transitions based on letter chapter mood
    this.currentAuroraOpacity = THREE.MathUtils.lerp(this.currentAuroraOpacity, this.targetAuroraOpacity, dt * 2.2);
    this.auroraUniforms.uTime.value = elapsed;
    this.auroraUniforms.uOpacity.value = this.currentAuroraOpacity;
    this.starMaterial.uniforms.uTime.value = elapsed;

    // Gentle porch lantern sway & hearth flicker
    this.porchLanternPivot.rotation.z = Math.sin(elapsed * 1.45) * 0.045;
    this.porchLanternPivot.rotation.x = Math.cos(elapsed * 1.1) * 0.025;
    this.porchLight.intensity = 3.2 + Math.sin(elapsed * 6.5) * 0.25 + Math.cos(elapsed * 11) * 0.12;
    this.hearthLight.intensity = 4.2 + Math.sin(elapsed * 8.2) * 0.65 + Math.cos(elapsed * 14) * 0.35;

    this.hearthFlameSprites.forEach((fl, idx) => {
      const sc = 0.42 + Math.sin(elapsed * 10 + idx * 1.8) * 0.07;
      fl.scale.set(sc, sc * 1.5, 1);
    });
    this.candleFlames.forEach((fl, idx) => {
      const sc = 0.2 + Math.sin(elapsed * 9 + idx * 2.3) * 0.025;
      fl.scale.set(sc, sc * 1.5, 1);
    });

    // Update drifting sakura petals
    this.petals.forEach((p) => {
      p.sprite.position.x += (p.vx + Math.sin(elapsed * 1.3 + p.phase) * 0.24) * dt;
      p.sprite.position.y += p.vy * dt;
      p.sprite.position.z += (p.vz + Math.cos(elapsed * 0.9 + p.phase) * 0.14) * dt;
      p.sprite.material.rotation = Math.sin(elapsed * 2 + p.phase) * 0.6;
      if (p.sprite.position.y < 0.15) {
        p.sprite.position.set((Math.random() - 0.5) * 14, 5.8 + Math.random() * 2, (Math.random() - 0.5) * 12 + 1.5);
      }
    });

    // Update golden fireflies
    this.fireflies.forEach((f) => {
      f.sprite.position.x += Math.sin(elapsed * 0.8 + f.phase) * 0.18 * dt;
      f.sprite.position.y += Math.cos(elapsed * 1.1 + f.phase) * 0.15 * dt;
      f.sprite.position.z += Math.sin(elapsed * 0.7 + f.phase * 1.4) * 0.18 * dt;
      f.sprite.material.opacity = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(elapsed * 2.4 + f.phase));
    });

    // Update chimney smoke wisps
    this.smokeWisps.forEach((w) => {
      w.sprite.position.y += w.vy * dt;
      w.sprite.position.x += (w.vx + Math.sin(elapsed + w.phase) * 0.08) * dt;
      w.sprite.position.z += w.vz * dt;
      const heightRatio = (w.sprite.position.y - 6.7) / 4.2;
      w.sprite.material.opacity = Math.max(0, 0.24 * (1 - heightRatio));
      const sc = 0.36 + heightRatio * 0.9;
      w.sprite.scale.set(sc, sc, 1);
      if (w.sprite.position.y > 10.9) {
        w.sprite.position.set(1.9, 6.75, -3.1);
      }
    });

    // Update burst hearts
    for (let i = this.burstHearts.length - 1; i >= 0; i--) {
      const h = this.burstHearts[i];
      h.phase += dt;
      h.sprite.position.x += h.vx * dt;
      h.sprite.position.y += h.vy * dt;
      h.sprite.position.z += h.vz * dt;
      h.vy *= 0.985;
      h.sprite.material.opacity = Math.max(0, 1 - h.phase / 2.2);
      if (h.phase >= 2.2) {
        this.scene.remove(h.sprite);
        h.sprite.material.dispose();
        this.burstHearts.splice(i, 1);
      }
    }

    // Stage camera & animation state machine
    this.targetParallax.lerp(this.mouseNorm, dt * 3.5);
    let desiredPos = new THREE.Vector3();
    let desiredLook = new THREE.Vector3();

    if (this.stage === 'outside') {
      desiredPos.set(
        0.4 + this.dragOffset.x + this.targetParallax.x * 0.45,
        2.3 + this.dragOffset.y + this.targetParallax.y * 0.2,
        14.2
      );
      desiredLook.set(0, 3.65, -0.5);
    } else if (this.stage === 'entering') {
      this.stageTimer += dt;
      const t = THREE.MathUtils.clamp(this.stageTimer / 2.6, 0, 1);
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

      // Swing door smoothly open inward (first 45% of animation)
      const doorT = THREE.MathUtils.smoothstep(t, 0.0, 0.45);
      this.doorPivot.rotation.y = -doorT * (Math.PI * 0.62);

      // Glide path: outside -> porch threshold -> looking down at desk & sealed envelope
      if (ease < 0.45) {
        const sub = ease / 0.45;
        desiredPos.lerpVectors(new THREE.Vector3(0.4, 2.3, 14.2), new THREE.Vector3(0, 1.85, 2.3), sub);
        desiredLook.lerpVectors(new THREE.Vector3(0, 3.65, -0.5), new THREE.Vector3(0, 1.65, -2.2), sub);
      } else {
        const sub = (ease - 0.45) / 0.55;
        desiredPos.lerpVectors(new THREE.Vector3(0, 1.85, 2.3), new THREE.Vector3(0, 2.22, -0.95), sub);
        desiredLook.lerpVectors(new THREE.Vector3(0, 1.65, -2.2), new THREE.Vector3(0, 1.54, -2.48), sub);
      }

      if (t >= 1) {
        this.stage = 'inside';
        this.stageTimer = 0;
        this.onStageReached?.('inside');
      }
    } else if (this.stage === 'inside') {
      // Gentle hover over the sealed letter on the oak desk (framed in lower center below caption)
      desiredPos.set(this.targetParallax.x * 0.12, 2.22 + this.targetParallax.y * 0.08, -0.95);
      desiredLook.set(0, 1.54, -2.48);
      // Wax seal inviting pulse
      const pulse = 1 + Math.sin(elapsed * 3.2) * 0.08;
      this.waxSealGroup.scale.set(pulse, pulse, 1);
    } else if (this.stage === 'opening-seal') {
      this.stageTimer += dt;
      const t = THREE.MathUtils.clamp(this.stageTimer / 1.55, 0, 1);
      // Dissolve wax seal and unfold flap
      const sealFade = 1 - THREE.MathUtils.smoothstep(t, 0.0, 0.35);
      this.waxSealGroup.scale.setScalar(Math.max(0.01, sealFade));
      if (sealFade <= 0.05) this.waxSealGroup.visible = false;

      const flapT = THREE.MathUtils.smoothstep(t, 0.15, 0.6);
      this.flapPivot.rotation.x = -flapT * Math.PI * 0.85;

      // Slide rising letter card upward
      const cardT = THREE.MathUtils.smoothstep(t, 0.4, 1.0);
      this.letterCardMesh.position.y = 0.02 + cardT * 0.56;

      desiredPos.lerpVectors(new THREE.Vector3(0, 2.22, -0.95), new THREE.Vector3(0, 1.92, -1.55), cardT);
      desiredLook.lerpVectors(new THREE.Vector3(0, 1.54, -2.48), new THREE.Vector3(0, 1.52, -2.5), cardT);

      if (t >= 1) {
        this.stage = 'letter';
        this.onStageReached?.('letter');
      }
    } else if (this.stage === 'letter') {
      // Drift subtly outside looking at the aurora / night sky & glowing cottage behind the translucent letter!
      desiredPos.set(
        Math.sin(elapsed * 0.12) * 0.8 + this.targetParallax.x * 0.25,
        2.9 + Math.cos(elapsed * 0.1) * 0.2,
        10.2
      );
      desiredLook.set(0, 3.8, -8.0);
    }

    const lerpSpeed = this.stage === 'entering' || this.stage === 'opening-seal' ? 12 : 4.2;
    this.camPosCurrent.lerp(desiredPos, Math.min(1, dt * lerpSpeed));
    this.camLookCurrent.lerp(desiredLook, Math.min(1, dt * lerpSpeed));
    this.camera.position.copy(this.camPosCurrent);
    this.camera.lookAt(this.camLookCurrent);

    this.renderer.render(this.scene, this.camera);
  };

  public dispose(): void {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
    this.canvas.removeEventListener('pointermove', this.handlePointerMove);
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointerup', this.handlePointerUp);
    this.canvas.removeEventListener('click', this.handleClick);
    this.renderer.dispose();
  }
}

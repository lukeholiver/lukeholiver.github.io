import {
  ACESFilmicToneMapping, Box3, DirectionalLight, Group, Mesh, MeshStandardMaterial, PerspectiveCamera,
  PMREMGenerator, Scene, Spherical, Vector3, WebGLRenderer, type Object3D,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

const VIEWS: Record<string, Vector3> = {
  angle: new Vector3(-0.28, 0.9, 0.85),
  top: new Vector3(0, 1, 0.0001),
  bottom: new Vector3(0, -1, 0.0001),
};

export function start(el: HTMLElement) {
  const stage = el.querySelector<HTMLElement>('.stage')!;
  const status = el.querySelector<HTMLElement>('.status')!;
  const posters = [...el.querySelectorAll<HTMLElement>('.poster')];
  const boardButtons = [...el.querySelectorAll<HTMLButtonElement>('[data-model]')];
  const partsButton = el.querySelector<HTMLButtonElement>('[data-parts]')!;

  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  stage.prepend(renderer.domElement);
  renderer.domElement.hidden = true;

  const scene = new Scene();
  scene.environment = new PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.75;
  const camera = new PerspectiveCamera(32, 1, 0.1, 100);
  const sun = new DirectionalLight(0xffffff, 1.6);
  sun.position.set(-2, 4, 3);
  camera.add(sun);
  scene.add(camera);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enablePan = false;
  // Leave the scroll wheel to the page until the viewer is clicked.
  controls.enableZoom = false;
  stage.addEventListener('pointerdown', () => (controls.enableZoom = true), { capture: true });
  stage.addEventListener('mouseleave', () => (controls.enableZoom = false));
  controls.minDistance = 0.6;
  controls.maxDistance = 9;
  // One finger still scrolls the page vertically; two fingers zoom.
  renderer.domElement.style.touchAction = 'pan-y';

  let queued = false;
  const draw = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; renderer.render(scene, camera); });
  };
  controls.addEventListener('change', draw);

  let current: Object3D | undefined;
  let size = new Vector3(2, 0.1, 1);
  const setView = (name: string) => {
    const dir = VIEWS[name].clone().normalize();
    controls.target.set(0, 0, 0);
    // Back the camera away until every corner of the board is in frame.
    for (let d = 1.5; d < controls.maxDistance; d *= 1.03) {
      camera.position.copy(dir).multiplyScalar(d);
      controls.update();
      camera.updateMatrixWorld();
      const fits = [-1, 1].every((x) => [-1, 1].every((y) => [-1, 1].every((z) => {
        const p = new Vector3(x * size.x, y * size.y, z * size.z).multiplyScalar(0.5).project(camera);
        return Math.abs(p.x) < 0.92 && Math.abs(p.y) < 0.9;
      })));
      if (fits) break;
    }
    draw();
  };

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = stage;
    if (!w || !h) return;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    draw();
  };
  new ResizeObserver(resize).observe(stage);

  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const cache = new Map<string, Promise<Group>>();
  const load = (url: string) => {
    if (!cache.has(url)) {
      const p = loader.loadAsync(url, (e) => {
        if (e.lengthComputable) status.textContent = `Loading 3D model, ${Math.round((e.loaded / e.total) * 100)}%`;
      }).then(({ scene: model }) => {
        model.traverse((o) => {
          if (!(o instanceof Mesh)) return;
          const m = o.material as MeshStandardMaterial;
          if (m.userData.ready) return;
          m.userData.ready = true;
          let top: Object3D | null = o;
          while (top && top.name !== 'parts') top = top.parent;
          if (top) {
            // Part colours are already linear. Only metals marked in the file keep a metal finish.
            const metal = m.metalness > 0 && m.metalness < 1;
            m.metalness = metal ? m.metalness : 0.05;
            m.roughness = metal ? m.roughness : 0.5;
            // Tone mapping washes out mid tones, so deepen them a little.
            if (!metal) m.color.setRGB(m.color.r ** 1.4, m.color.g ** 1.4, m.color.b ** 1.4);
            return;
          }
          const { r, g, b } = m.color;
          const pad = (r > 0.6 && b < 0.05) || (r === 0.5 && g === 0.5 && b === 0.5);
          // KiCad writes display colours for the board itself where glTF expects linear ones.
          if (pad) m.color.set(0xd9a93a);
          else m.color.convertSRGBToLinear();
          m.metalness = pad ? 0.7 : 0.05;
          m.roughness = pad ? 0.35 : 0.5;
          // Silkscreen sits on the solder mask, and both are see-through, so fix the draw order.
          if (m.transparent) {
            const silk = r > 0.95;
            o.renderOrder = silk ? 2 : 1;
            if (silk) Object.assign(m, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, opacity: 1 });
          }
        });
        // Lay portrait boards on their side so they fill the frame.
        const flat = new Box3().setFromObject(model).getSize(new Vector3());
        if (flat.z > flat.x) model.rotation.y = -Math.PI / 2;
        model.updateMatrixWorld(true);
        const box = new Box3().setFromObject(model);
        const centre = box.getCenter(new Vector3());
        const scale = 2 / box.getSize(new Vector3()).x;
        model.position.copy(centre).multiplyScalar(-scale);
        model.scale.setScalar(scale);
        return new Group().add(model);
      });
      p.catch(() => cache.delete(url));
      cache.set(url, p);
    }
    return cache.get(url)!;
  };

  const showParts = () => {
    const parts = current?.getObjectByName('parts');
    if (parts) parts.visible = partsButton.getAttribute('aria-pressed') === 'true';
    draw();
  };

  let wanted = '';
  const showBoard = async (button: HTMLButtonElement) => {
    const url = (wanted = button.dataset.model!);
    const i = boardButtons.indexOf(button);
    boardButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    renderer.domElement.hidden = true;
    posters.forEach((p, n) => (p.hidden = n !== i));
    status.textContent = 'Loading 3D model';
    try {
      const board = await load(url);
      if (wanted !== url) return;
      if (current) scene.remove(current);
      scene.add((current = board));
      size = new Box3().setFromObject(board).getSize(new Vector3());
      posters.forEach((p) => (p.hidden = true));
      renderer.domElement.hidden = false;
      status.textContent = matchMedia('(pointer: coarse)').matches ? 'Drag to rotate, pinch to zoom' : 'Drag to rotate, click then scroll to zoom';
      resize();
      showParts();
      setView('angle');
    } catch (e) {
      console.error(e);
      if (wanted === url) status.textContent = 'The 3D model did not load. Select the board to try again.';
    }
  };

  boardButtons.forEach((b) => b.addEventListener('click', () => showBoard(b)));
  el.querySelectorAll<HTMLButtonElement>('[data-view]').forEach((b) => b.addEventListener('click', () => setView(b.dataset.view!)));
  partsButton.addEventListener('click', () => {
    partsButton.setAttribute('aria-pressed', String(partsButton.getAttribute('aria-pressed') !== 'true'));
    showParts();
  });
  stage.addEventListener('keydown', (e) => {
    const step = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, -0.15], ArrowDown: [0, 0.15] }[e.key];
    if (!step) return;
    e.preventDefault();
    const s = new Spherical().setFromVector3(camera.position);
    s.theta += step[0];
    s.phi += step[1];
    s.makeSafe();
    camera.position.setFromSpherical(s);
    controls.update();
    draw();
  });
  showBoard(boardButtons[0]);
}

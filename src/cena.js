import {
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  WebGLRenderer,
} from "three";
import { formas, VIVAS } from "./formas.js";

// Inclinação, giro e tamanho de cada forma.
const POSES = {
  ciclo: { x: 0.25, giro: 0.12, escala: 1.12 },
  celulas: { x: 0.2, giro: 0.16, escala: 1 },
  cidade: { x: 0.42, giro: 0.12, escala: 1.02 },
  sacola: { x: 0.18, giro: 0.2, escala: 0.95, y: 0.5 },
  portao: { x: 0.12, giro: 0, escala: 1, y: 0.62 },
  discos: { x: 0.42, giro: 0.14, escala: 1.05 },
  rede: { x: 0.1, giro: 0.12, escala: 1.08 },
  plano: { x: 0.12, giro: 0, escala: 1.5 },
  nucleo: { x: 0.36, giro: 0.12, escala: 0.95, sobe: 0.3 },
};

const DISTANCIA = 9;

// O mesmo corte do CSS: tela estreita ou em pé.
const ESTREITA = matchMedia("(max-width: 760px), (max-aspect-ratio: 1/1)");

const VERTICE = `
  attribute float semente;
  uniform float tamanho;
  uniform float densidade;
  varying float brilho;
  varying float destaque;
  void main() {
    vec4 p = modelViewMatrix * vec4(position, 1.0);
    destaque = step(0.93, semente);
    brilho = smoothstep(-${DISTANCIA}.0 - 1.3, -${DISTANCIA}.0 + 1.1, p.z);
    gl_Position = projectionMatrix * p;
    gl_PointSize = tamanho * densidade * (0.6 + semente * 0.7 + destaque * 0.9) / -p.z;
  }
`;

const FRAGMENTO = `
  uniform vec3 cor;
  uniform vec3 sinal;
  varying float brilho;
  varying float destaque;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.32, d) * mix(0.18, 0.95, brilho);
    gl_FragColor = vec4(mix(cor, sinal, destaque), a);
    #include <colorspace_fragment>
  }
`;

export function criarCena(canvas, { parado }) {
  const render = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "high-performance" });
  const cena = new Scene();
  const camera = new PerspectiveCamera(20, 1, 0.1, 30);
  camera.position.z = DISTANCIA;

  const total = matchMedia("(max-width: 760px)").matches ? 9000 : 18000;
  const pontos = new Float32Array(total * 3);
  const alvo = new Float32Array(total * 3);
  const semente = Float32Array.from({ length: total }, (_, i) => (i * 0.61803398875) % 1);

  const geometria = new BufferGeometry();
  geometria.setAttribute("position", new BufferAttribute(pontos, 3));
  geometria.setAttribute("semente", new BufferAttribute(semente, 1));
  const material = new ShaderMaterial({
    vertexShader: VERTICE,
    fragmentShader: FRAGMENTO,
    transparent: true,
    depthWrite: false,
    uniforms: {
      tamanho: { value: 23 },
      densidade: { value: 1 },
      cor: { value: new Color("#f3f5ff") },
      sinal: { value: new Color("#d9ff43") },
    },
  });
  const nuvem = new Points(geometria, material);
  nuvem.frustumCulled = false;
  const grupo = new Group();
  grupo.add(nuvem);
  cena.add(grupo);

  let forma = "ciclo";
  let lado = 1;
  let tempo = 0;
  let anterior = 0;
  let quadro = 0;
  let desdeTroca = 0;
  const mouse = { x: 0, y: 0 };

  function mirar() {
    const f = formas[forma];
    for (let i = 0; i < total; i++) alvo.set(f(i, total, tempo), i * 3);
  }

  function lugar() {
    const meia = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
    const largo = !ESTREITA.matches;
    const pose = POSES[forma];
    const aberto = forma === "plano";
    const largura = meia * camera.aspect;
    return {
      x: largo && !aberto ? lado * largura * 0.45 : 0,
      y: aberto ? (largo ? 0 : -meia * 0.32) : meia * (largo ? (pose.sobe ?? 0) : 0.36),
      escala: pose.escala * (largo || aberto ? Math.min(1, largura / 2.1) : Math.min(0.85, largura / 1.35)),
    };
  }

  function posicionar(k) {
    const { x, y, escala } = lugar();
    const pose = POSES[forma];
    grupo.position.x += (x - grupo.position.x) * k;
    grupo.position.y += (y - grupo.position.y) * k;
    grupo.scale.setScalar(grupo.scale.x + (escala - grupo.scale.x) * k);
    grupo.rotation.x += (pose.x + mouse.y * 0.18 - grupo.rotation.x) * k;
    grupo.rotation.y += ((pose.y ?? 0) * -lado + mouse.x * 0.3 - grupo.rotation.y) * k;
  }

  function desenhar(agora) {
    const passo = Math.min((agora - anterior) / 1000, 0.5);
    anterior = agora;
    tempo += passo;
    desdeTroca += passo;
    if (VIVAS.has(forma)) mirar();

    // Cada ponto tem a sua pressa. É isso que faz a forma se desfazer antes de se refazer.
    const solto = Math.max(0, 1 - desdeTroca / 0.9);
    for (let i = 0; i < total; i++) {
      const k = 1 - Math.exp(-passo * (1.6 + semente[i] * 4.5));
      const j = i * 3;
      const onda = solto * Math.min(passo, 0.05) * 1.4;
      pontos[j] += (alvo[j] - pontos[j]) * k + Math.sin(pontos[j + 1] * 5 + semente[i] * 6) * onda;
      pontos[j + 1] += (alvo[j + 1] - pontos[j + 1]) * k + Math.cos(pontos[j] * 5 + semente[i] * 6) * onda;
      pontos[j + 2] += (alvo[j + 2] - pontos[j + 2]) * k;
    }
    geometria.attributes.position.needsUpdate = true;

    const { giro } = POSES[forma];
    if (giro) nuvem.rotation.y += giro * passo;
    else nuvem.rotation.y -= Math.atan2(Math.sin(nuvem.rotation.y), Math.cos(nuvem.rotation.y)) * Math.min(1, passo * 3);
    posicionar(1 - Math.exp(-passo * 3));
    render.render(cena, camera);
    quadro = requestAnimationFrame(desenhar);
  }

  // Sem animação: troca direto para a forma pronta.
  function fixar() {
    mirar();
    pontos.set(alvo);
    geometria.attributes.position.needsUpdate = true;
    nuvem.rotation.y = POSES[forma].giro ? 0.5 : 0;
    posicionar(1);
    render.render(cena, camera);
  }

  function ajustar() {
    const densidade = Math.min(devicePixelRatio, 2);
    render.setPixelRatio(densidade);
    render.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    material.uniforms.densidade.value = densidade * Math.max(0.75, Math.min(1.25, innerHeight / 850));
    if (parado) fixar();
  }

  for (let i = 0; i < pontos.length; i++) pontos[i] = (((i * 0.7548776662) % 1) - 0.5) * 5;
  mirar();
  ajustar();
  posicionar(1);
  addEventListener("resize", ajustar);

  if (!parado) {
    addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      mouse.x = (e.clientX / innerWidth) * 2 - 1;
      mouse.y = (e.clientY / innerHeight) * 2 - 1;
    });
    document.addEventListener("visibilitychange", () => {
      cancelAnimationFrame(quadro);
      if (document.hidden) return;
      anterior = performance.now();
      quadro = requestAnimationFrame(desenhar);
    });
    anterior = performance.now();
    quadro = requestAnimationFrame(desenhar);
  }

  return function mostrar(nome, novoLado) {
    if (nome === forma && novoLado === lado) return;
    forma = nome;
    lado = novoLado;
    desdeTroca = 0;
    if (parado) fixar();
    else mirar();
  };
}

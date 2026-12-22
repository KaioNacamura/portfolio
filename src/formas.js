// Cada forma recebe (i, total, tempo) e devolve onde o ponto i deve estar, num espaço de -1 a 1.
// O sorteio é fixo por ponto, então a mesma forma sai igual em toda visita.

const TAU = Math.PI * 2;
const sorteio = (i, sal) => {
  const x = Math.sin(i * 127.1 + sal * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const entre = (i, sal, a, b) => a + sorteio(i, sal) * (b - a);

// Ciclo do DevOps: um oito deitado, com os pontos correndo por ele.
function ciclo(i, total, tempo) {
  const t = (i / total) * TAU + tempo * 0.12;
  const volta = entre(i, 1, 0, TAU);
  const raio = 0.13 + 0.05 * Math.sin(t * 2);
  const d = 1 + Math.sin(t) ** 2;
  return [
    (1.25 * Math.cos(t)) / d + Math.cos(volta) * raio * Math.cos(t),
    (1.45 * Math.sin(t) * Math.cos(t)) / d + Math.cos(volta) * raio,
    Math.sin(t) * 0.35 + Math.sin(volta) * raio,
  ];
}

// Quatorze células separadas: os dados de uma empresa não encostam nos da outra.
const CENTROS = [[0, 0, 0], ...esfera(13).map((p) => p.map((v) => v * 0.82))];
function celulas(i) {
  const [cx, cy, cz] = CENTROS[i % CENTROS.length];
  const [x, y, z] = naEsfera(i);
  const raio = i % 5 ? 0.2 : 0.2 * Math.cbrt(sorteio(i, 9));
  return [cx + x * raio, cy + y * raio, cz + z * raio];
}

// Quadras com prédios de alturas diferentes, andares marcados e o contorno das quinas.
const LADO = 4;
const PASSO = 0.44;
function cidade(i) {
  if (i % 11 === 0) {
    const eixo = Math.floor(entre(i, 1, 0, LADO + 1)) * PASSO - (LADO * PASSO) / 2;
    const v = entre(i, 2, -1, 1) * LADO * PASSO * 0.5;
    return i % 2 ? [eixo, -0.8, v] : [v, -0.8, eixo];
  }
  const lote = i % (LADO * LADO);
  const [col, lin] = [lote % LADO, Math.floor(lote / LADO)];
  const altura = 0.35 + sorteio(lote, 33) * 1.15;
  const [cx, cz] = [(col - 1.5) * PASSO, (lin - 1.5) * PASSO];
  const parte = sorteio(i, 5);
  if (parte < 0.3) {
    const quina = Math.floor(sorteio(i, 6) * 4);
    return [cx + (quina % 2 ? 0.14 : -0.14), -0.8 + entre(i, 4, 0, altura), cz + (quina > 1 ? 0.14 : -0.14)];
  }
  const [px, pz] = noQuadrado(i, 0.14);
  const andares = Math.floor(altura / 0.1);
  const andar = parte < 0.45 ? altura : Math.floor(entre(i, 4, 0, andares)) * 0.1;
  return [cx + px, -0.8 + andar, cz + pz];
}

// Sacola de compras com duas alças.
function sacola(i) {
  if (i % 7 === 0) {
    const t = entre(i, 5, 0, Math.PI);
    const g = entre(i, 6, 0, TAU);
    const frente = i % 2 ? 0.2 : -0.2;
    return [Math.cos(t) * 0.27 + Math.cos(g) * 0.02, 0.4 + Math.sin(t) * 0.42, frente + Math.sin(g) * 0.02];
  }
  const y = entre(i, 7, -0.85, 0.42);
  const abre = 1 + (0.42 - y) * 0.1;
  const [x, z] = noQuadrado(i, 1);
  if (i % 9 === 0) return [entre(i, 8, -0.7, 0.7), -0.85, entre(i, 9, -0.34, 0.34)];
  return [x * 0.6 * abre, y, z * 0.29 * abre];
}

// Portão: parte dos pontos atravessa, parte bate e fica.
function portao(i, total, tempo) {
  if (i % 4 === 0) {
    const faixa = entre(i, 1, 0, 1);
    const barrado = i % 12 === 0;
    const z = -1.6 + ((faixa + tempo * 0.07) % 1) * 3.2;
    return [entre(i, 2, -0.42, 0.42), entre(i, 3, -0.75, 0.55), barrado ? Math.min(z, -0.12) : z];
  }
  const casca = (i % 3) * 0.09;
  const largura = 0.6 + casca;
  const z = entre(i, 4, -0.1, 0.1);
  const arco = Math.PI * largura;
  const passo = entre(i, 5, 0, 2.3 + arco);
  if (passo < 1.15) return [-largura, -0.9 + passo, z];
  if (passo < 2.3) return [largura, -0.9 + passo - 1.15, z];
  const t = (passo - 2.3) / largura;
  return [Math.cos(t) * largura, 0.25 + Math.sin(t) * largura, z];
}

// Banco de dados: discos empilhados.
function discos(i) {
  const camada = i % 4;
  const base = -0.78 + camada * 0.44;
  const a = entre(i, 1, 0, TAU);
  const borda = i % 5 < 3;
  const raio = borda ? 0.72 : 0.72 * Math.sqrt(sorteio(i, 2));
  const y = borda ? entre(i, 3, 0, 0.27) : i % 2 ? 0 : 0.27;
  return [Math.cos(a) * raio, base + y, Math.sin(a) * raio];
}

// Notas ligadas: nós e as linhas entre os vizinhos mais próximos.
const NOTAS = esfera(34).map((p, i) => p.map((v) => v * entre(i, 21, 0.45, 1)));
const LIGACOES = NOTAS.flatMap((a, i) =>
  NOTAS.map((b, j) => [j, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])])
    .filter(([j]) => j !== i)
    .sort((x, y) => x[1] - y[1])
    .slice(0, 3)
    .map(([j]) => [a, NOTAS[j]]),
);
function rede(i) {
  if (i % 2) {
    const [a, b] = LIGACOES[i % LIGACOES.length];
    const t = sorteio(i, 2);
    return a.map((v, k) => v + (b[k] - v) * t);
  }
  const no = (i / 2) % NOTAS.length;
  const raio = 0.03 + sorteio(no, 22) * 0.07;
  return naEsfera(i).map((v, k) => NOTAS[no][k] + v * raio);
}

// Chão ondulado, baixo e largo, para o texto da trajetória ficar limpo.
function plano(i, total, tempo) {
  const x = entre(i, 1, -2.6, 2.6);
  const z = entre(i, 2, -1.8, 1.4);
  return [x, -0.95 + 0.13 * Math.sin(x * 2.4 + tempo * 0.5) * Math.cos(z * 2 + tempo * 0.35), z];
}

// Tudo se junta num núcleo só.
function nucleo(i, total, tempo) {
  const [x, y, z] = naEsfera(i);
  if (i % 6 === 0) {
    const a = entre(i, 5, 0, TAU) + tempo * 0.15;
    const r = entre(i, 6, 0.98, 1.2);
    return [Math.cos(a) * r, Math.sin(a) * r * 0.12, Math.sin(a) * r];
  }
  const raio = 0.64;
  return [x * raio, y * raio, z * raio];
}

function esfera(n) {
  return Array.from({ length: n }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / n;
    const r = Math.sqrt(1 - y * y);
    const a = i * 2.399963;
    return [Math.cos(a) * r, y, Math.sin(a) * r];
  });
}

function naEsfera(i) {
  const y = entre(i, 11, -1, 1);
  const r = Math.sqrt(1 - y * y);
  const a = entre(i, 12, 0, TAU);
  return [Math.cos(a) * r, y, Math.sin(a) * r];
}

function noQuadrado(i, meio) {
  const v = entre(i, 14, -meio, meio);
  const lado = Math.floor(sorteio(i, 15) * 4);
  return [[v, -meio], [v, meio], [-meio, v], [meio, v]][lado];
}

export const formas = { ciclo, celulas, cidade, sacola, portao, discos, rede, plano, nucleo };
export const VIVAS = new Set(["ciclo", "portao", "plano", "nucleo"]);

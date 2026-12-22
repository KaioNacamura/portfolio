import "./estilo.css";
import { criarCena } from "./cena.js";

const parado = matchMedia("(prefers-reduced-motion: reduce)").matches;
const raiz = document.documentElement;
let mostrar = () => {};

try {
  mostrar = criarCena(document.querySelector("#cena"), { parado });
} catch {
  // Sem WebGL a página continua inteira, só perde o fundo.
}

raiz.classList.add("animado");

const secoes = document.querySelectorAll("[data-forma]");
const links = document.querySelectorAll(".topo nav a");

// A faixa no meio da tela decide qual seção manda na cena.
const meio = new IntersectionObserver(
  (entradas) => {
    for (const { isIntersecting, target } of entradas) {
      if (!isIntersecting) continue;
      mostrar(target.dataset.forma, target.classList.contains("direita") ? -1 : 1);
      raiz.classList.toggle("rolou", target.id !== "inicio");
      const dona = target.closest("[id]")?.id;
      for (const a of links) {
        if (a.hash === `#${dona}`) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      }
    }
  },
  { rootMargin: "-50% 0px -49% 0px" },
);

const entrada = new IntersectionObserver(
  (entradas) => {
    for (const { isIntersecting, target } of entradas) {
      if (!isIntersecting) continue;
      target.classList.add("visto");
      entrada.unobserve(target);
    }
  },
  { rootMargin: "0px 0px -30% 0px" },
);

secoes.forEach((s) => {
  meio.observe(s);
  entrada.observe(s);
});

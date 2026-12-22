# portfolio

No ar em https://kaionacamura.github.io/portfolio/

Minha página de apresentação. Dezoito mil pontos formam um desenho para cada projeto e se remontam conforme a página rola.

## Rodando

Precisa de Node 22 ou mais novo.

```bash
npm ci
npm run dev
```

`npm run build` gera a versão final em `dist/`, pronta para qualquer hospedagem estática. A página no ar é o conteúdo dessa pasta no branch `gh-pages`.

## Como funciona

```
index.html       o conteúdo
src/estilo.css   cores, texto e layout
src/formas.js    as formas, cada uma é uma função que diz onde o ponto fica
src/cena.js      three.js: move os pontos até a forma da vez
src/main.js      descobre qual seção está na tela e avisa a cena
```

Para trocar um projeto, edite o `<article>` no `index.html`. O `data-forma` escolhe o desenho: `ciclo`, `celulas`, `cidade`, `sacola`, `portao`, `discos`, `rede`, `plano` ou `nucleo`.

## Decisões

- **O texto não depende do 3D.** Sem WebGL a página continua inteira, só perde o fundo.
- **Quem prefere menos movimento recebe as formas paradas.** A página respeita a configuração do sistema.
- **No celular são nove mil pontos.** E a animação para quando a aba fica escondida.

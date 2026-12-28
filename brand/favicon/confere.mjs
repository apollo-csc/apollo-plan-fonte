// Confere o favicon do ApolloPlan (símbolo preto com filete branco, padrão "C").
// Uso, na raiz do repositório: node --test brand/favicon/confere.mjs
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { inflateSync } from "node:zlib";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const apps = ["web", "admin", "space"];
const pasta = (app) => join(raiz, "apps", app, "app", "assets", "favicon");
const sha = (dados) => createHash("sha256").update(dados).digest("hex");

// Lê um PNG RGBA de 8 bits sem entrelaçamento e devolve os pixels.
function lePng(dados) {
  assert.equal(dados.subarray(1, 4).toString("latin1"), "PNG");
  const largura = dados.readUInt32BE(16);
  const altura = dados.readUInt32BE(20);
  assert.deepEqual([dados[24], dados[25], dados[28]], [8, 6, 0], "PNG precisa ser RGBA de 8 bits");
  const partes = [];
  for (let p = 8; p < dados.length; ) {
    const tamanho = dados.readUInt32BE(p);
    const tipo = dados.subarray(p + 4, p + 8).toString("latin1");
    if (tipo === "IDAT") partes.push(dados.subarray(p + 8, p + 8 + tamanho));
    p += 12 + tamanho;
  }
  const bruto = inflateSync(Buffer.concat(partes));
  const passo = largura * 4;
  const pixels = Buffer.alloc(passo * altura);
  for (let y = 0; y < altura; y++) {
    const filtro = bruto[y * (passo + 1)];
    for (let x = 0; x < passo; x++) {
      const v = bruto[y * (passo + 1) + 1 + x];
      const a = x >= 4 ? pixels[y * passo + x - 4] : 0;
      const b = y > 0 ? pixels[(y - 1) * passo + x] : 0;
      const c = x >= 4 && y > 0 ? pixels[(y - 1) * passo + x - 4] : 0;
      let soma = 0;
      if (filtro === 1) soma = a;
      else if (filtro === 2) soma = b;
      else if (filtro === 3) soma = (a + b) >> 1;
      else if (filtro === 4) {
        const pa = Math.abs(b - c);
        const pb = Math.abs(a - c);
        const pc = Math.abs(a + b - 2 * c);
        soma = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      pixels[y * passo + x] = (v + soma) & 255;
    }
  }
  return { largura, altura, pixels };
}

// Conta pixels visíveis com cor (não cinza), claros e escuros.
function mede({ pixels }) {
  const m = { comCor: 0, claros: 0, escuros: 0 };
  for (let i = 0; i < pixels.length; i += 4) {
    const [r, g, b, alfa] = pixels.subarray(i, i + 4);
    if (alfa < 128) continue;
    if (Math.max(r, g, b) - Math.min(r, g, b) > 24) m.comCor++;
    else if (r > 200) m.claros++;
    else if (r < 60) m.escuros++;
  }
  return m;
}

function entradasIco(dados) {
  assert.deepEqual([dados.readUInt16LE(0), dados.readUInt16LE(2)], [0, 1], "cabeçalho de ICO");
  return Array.from({ length: dados.readUInt16LE(4) }, (_, i) => {
    const p = 6 + i * 16;
    const inicio = dados.readUInt32LE(p + 12);
    return { lado: dados[p], png: dados.subarray(inicio, inicio + dados.readUInt32LE(p + 8)) };
  });
}

function semVerde(png, lado) {
  const imagem = lePng(png);
  assert.deepEqual([imagem.largura, imagem.altura], [lado, lado]);
  const m = mede(imagem);
  assert.equal(m.comCor, 0, `${lado} px: ainda há pixel colorido`);
  assert.ok(m.claros > 0 && m.escuros > 0, `${lado} px: precisa ter filete claro e símbolo escuro`);
}

test("PNG 16 e 32: símbolo preto com filete branco, sem verde", () => {
  for (const app of apps) {
    semVerde(readFileSync(join(pasta(app), "favicon-16x16.png")), 16);
    semVerde(readFileSync(join(pasta(app), "favicon-32x32.png")), 32);
  }
});

test("ICO: entradas 16, 32 e 48 no mesmo desenho", () => {
  for (const app of apps) {
    const entradas = entradasIco(readFileSync(join(pasta(app), "favicon.ico")));
    assert.deepEqual(entradas.map((e) => e.lado), [16, 32, 48]);
    for (const e of entradas) semVerde(e.png, e.lado);
  }
});

test("/favicon.ico existe na pasta pública de cada app, igual ao ICO dos assets", () => {
  for (const app of apps) {
    const publico = join(raiz, "apps", app, "public", "favicon.ico");
    assert.ok(existsSync(publico), `falta ${publico}`);
    assert.equal(sha(readFileSync(publico)), sha(readFileSync(join(pasta(app), "favicon.ico"))));
  }
});

test("os três apps usam os mesmos arquivos", () => {
  for (const nome of ["favicon-16x16.png", "favicon-32x32.png", "favicon.ico", "favicon.svg"]) {
    const somas = new Set(apps.map((app) => sha(readFileSync(join(pasta(app), nome)))));
    assert.equal(somas.size, 1, `${nome} difere entre os apps`);
  }
});

test("SVG: símbolo preto, filete branco, fundo transparente", () => {
  const svg = readFileSync(join(pasta("web"), "favicon.svg"), "utf8");
  assert.match(svg, /filete-branco/);
  assert.doesNotMatch(svg, /#2FE68C|#C3DC4A/i);
});

test("pontos de entrada apontam PNG 32, PNG 16, SVG e ICO", () => {
  const arquivos = apps.map((app) => join(raiz, "apps", app, "app", "root.tsx"));
  arquivos.push(join(raiz, "apps", "web", "app", "layout.tsx"));
  const trechos = ["favicon-32x32.png?url", "favicon-16x16.png?url", "favicon.svg?url", "favicon.ico?url"];
  for (const arquivo of arquivos) {
    const texto = readFileSync(arquivo, "utf8");
    for (const trecho of [...trechos, "image/svg+xml"]) {
      assert.ok(texto.includes(trecho), `${arquivo}: falta ${trecho}`);
    }
  }
});

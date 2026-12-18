/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

// APOLLO-541: link do código-fonte (AGPL-3.0, seção 13).
// Roda com: pnpm --filter=@plane/constants test   (node:test, sem dependência nova)

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { resolveSourceCodeUrl } from "../src/source-code.ts";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const read = (p: string) => readFileSync(resolve(ROOT, p), "utf8");

const TAG_URL = "https://github.com/apollo-csc/apollo-plan-fonte/tree/5c665c8";

test("aceita a URL https da tag do espelho", () => {
  assert.equal(resolveSourceCodeUrl(TAG_URL), TAG_URL);
  assert.equal(resolveSourceCodeUrl(`  ${TAG_URL}\n`), TAG_URL);
  assert.equal(resolveSourceCodeUrl("http://exemplo.test/fonte.tar.gz"), "http://exemplo.test/fonte.tar.gz");
});

test("vazio ou ausente esconde o link", () => {
  assert.equal(resolveSourceCodeUrl(undefined), "");
  assert.equal(resolveSourceCodeUrl(null), "");
  assert.equal(resolveSourceCodeUrl(""), "");
  assert.equal(resolveSourceCodeUrl("   "), "");
});

test("recusa endereço que não é http(s) absoluto", () => {
  assert.equal(resolveSourceCodeUrl("javascript:alert(1)"), "");
  assert.equal(resolveSourceCodeUrl("data:text/html,oi"), "");
  assert.equal(resolveSourceCodeUrl("ftp://exemplo.test/fonte"), "");
  assert.equal(resolveSourceCodeUrl("/fonte"), "");
  assert.equal(resolveSourceCodeUrl("github.com/apollo-csc/apollo-plan-fonte"), "");
});

test("SOURCE_CODE_URL vem da variável de build, sem endereço fixo no código", () => {
  const src = read("packages/constants/src/source-code.ts");
  assert.match(src, /resolveSourceCodeUrl\(process\.env\.VITE_SOURCE_CODE_URL\)/);
  assert.doesNotMatch(src, /https?:\/\//);
  assert.match(read("packages/constants/src/index.ts"), /export \* from "\.\/source-code";/);
});

test("a variável chega à build do web (Dockerfile, turbo e build.apollo.yml)", () => {
  const docker = read("apps/web/Dockerfile.web");
  assert.match(docker, /^ARG VITE_SOURCE_CODE_URL=""$/m);
  assert.match(docker, /^ENV VITE_SOURCE_CODE_URL=\$VITE_SOURCE_CODE_URL$/m);
  // o ENV precisa vir antes do build do turbo
  assert.ok(docker.indexOf("ENV VITE_SOURCE_CODE_URL") < docker.indexOf("turbo run build"));
  const turbo = JSON.parse(read("turbo.json")) as { globalEnv: string[] };
  assert.ok(turbo.globalEnv.includes("VITE_SOURCE_CODE_URL"));
  assert.match(read("build.apollo.yml"), /VITE_SOURCE_CODE_URL: \$\{VITE_SOURCE_CODE_URL:-\}/);
});

test("textos ficam na tradução pt-BR (e en de reserva), não fixos no código", () => {
  const pt = read("packages/i18n/src/locales/pt-BR/translations.ts");
  assert.match(pt, /source_code_agpl: "Código-fonte \(licença AGPL\)"/);
  assert.match(pt, /login_free_software_notice: "ApolloPlan é software livre:"/);
  assert.match(pt, /login_source_code_link: "código-fonte \(AGPL-3\.0\)"/);
  const en = read("packages/i18n/src/locales/en/translations.ts");
  for (const k of ["source_code_agpl", "login_free_software_notice", "login_source_code_link"]) {
    assert.match(en, new RegExp(`\\b${k}: "`));
  }
});

test("menu de ajuda: item do código-fonte em nova aba, só com URL", () => {
  const help = read("apps/web/core/components/workspace/sidebar/help-section/root.tsx");
  assert.match(help, /\{SOURCE_CODE_URL && \(/);
  assert.match(help, /window\.open\(SOURCE_CODE_URL, "_blank", "noopener,noreferrer"\)/);
  assert.match(help, /t\("source_code_agpl"\)/);
});

test("tela de entrada: aviso no rodapé com link em nova aba, só com URL", () => {
  const shell = read("apps/web/core/components/auth-screens/apollo-login-shell.tsx");
  assert.match(shell, /\{SOURCE_CODE_URL && \(/);
  assert.match(shell, /href=\{SOURCE_CODE_URL\} target="_blank" rel="noopener noreferrer"/);
  assert.match(shell, /t\("login_free_software_notice"\)/);
  assert.match(shell, /t\("login_source_code_link"\)/);
  // o rodapé é usado pela tela de entrada
  assert.match(read("apps/web/core/components/account/auth-forms/auth-root.tsx"), /<ApolloLoginRodape \/>/);
});

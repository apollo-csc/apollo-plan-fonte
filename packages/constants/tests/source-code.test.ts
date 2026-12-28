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

test("tela de entrada: sem o bloco de avisos abaixo do ApolloAuth (APOLLO-687)", () => {
  const shell = read("apps/web/core/components/auth-screens/apollo-login-shell.tsx");
  assert.doesNotMatch(shell, /ApolloLoginRodape|alogin-legal|alogin-assinatura|alogin-fonte/);
  assert.doesNotMatch(read("apps/web/core/components/account/auth-forms/auth-root.tsx"), /ApolloLoginRodape/);
  const css = read("apps/web/core/components/auth-screens/apollo-login.css");
  assert.doesNotMatch(css, /alogin-(legal|assinatura|fonte)/);
});

test("menu de ajuda: avisos que saíram da tela de entrada, com o link do código-fonte", () => {
  const help = read("apps/web/core/components/workspace/sidebar/help-section/root.tsx");
  assert.match(help, /data-testid="apollo-avisos-ajuda"/);
  assert.match(help, /t\("terms_privacy_notice"\)/);
  assert.match(help, /t\("login_free_software_notice"\)/);
  assert.match(help, /href=\{SOURCE_CODE_URL\}\s+target="_blank"\s+rel="noopener noreferrer"/);
  assert.match(help, /t\("login_source_code_link"\)/);
  const pt = read("packages/i18n/src/locales/pt-BR/translations.ts");
  assert.match(pt, /terms_privacy_notice: "Ao usar o ApolloPlan, você concorda com os Termos de Uso e a Política/);
  assert.match(read("packages/i18n/src/locales/en/translations.ts"), /\bterms_privacy_notice: "/);
});

test("menu de ajuda: o link dos avisos abre por window.open, porque o menu cancela o clique", () => {
  const help = read("apps/web/core/components/workspace/sidebar/help-section/root.tsx");
  // o menu cancela a ação padrão de todo clique interno; se isso mudar, este teste avisa
  const menu = read("packages/ui/src/dropdowns/custom-menu.tsx");
  assert.match(menu, /onClick=\{\(e\) => \{\s+e\.stopPropagation\(\);\s+e\.preventDefault\(\);\s+handleOnClick\(\);/);
  const abrir = help.match(/const abrirCodigoFonte = [^{]+\{([\s\S]*?)\n {2}\};/);
  assert.ok(abrir, "falta a função abrirCodigoFonte");
  assert.match(abrir?.[1] ?? "", /e\.preventDefault\(\);/);
  assert.match(abrir?.[1] ?? "", /window\.open\(SOURCE_CODE_URL, "_blank", "noopener,noreferrer"\)/);
  const link = help.match(/<a\s+href=\{SOURCE_CODE_URL\}[\s\S]*?<\/a>/);
  assert.ok(link, "falta o link dos avisos");
  assert.match(link?.[0] ?? "", /onClick=\{abrirCodigoFonte\}/);
  assert.match(link?.[0] ?? "", /onKeyDown=/);
  // altura maior só neste menu, para os avisos do fim caberem
  assert.match(help, /optionsClassName="max-h-\[min\(24rem,80vh\)\]!"/);
});

/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

/**
 * Apollo (APOLLO-541): endereço do código-fonte da versão que está rodando,
 * exigido pela AGPL-3.0, seção 13.
 *
 * Vem da variável de build VITE_SOURCE_CODE_URL (a URL da tag do espelho
 * público apollo-csc/apollo-plan-fonte da versão publicada). Nunca fica fixo no
 * código: cada publicação aponta para a sua própria tag.
 *
 * Só aceita endereço http(s) absoluto. Vazio ou inválido devolve "", e a tela
 * esconde o link em vez de mostrar um link quebrado.
 */
export function resolveSourceCodeUrl(raw: string | undefined | null): string {
  const value = (raw ?? "").trim();
  if (!value) return "";
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") return "";
    return url.toString();
  } catch {
    return "";
  }
}

export const SOURCE_CODE_URL = resolveSourceCodeUrl(process.env.VITE_SOURCE_CODE_URL);

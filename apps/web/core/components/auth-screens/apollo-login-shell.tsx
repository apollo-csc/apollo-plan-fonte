/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import React from "react";
import { SOURCE_CODE_URL } from "@plane/constants";
import { useTranslation } from "@plane/i18n";
import "@plane/tailwind-config/apollo-login.css";
import "./apollo-login.css";

/*
 * Casca compartilhada por todas as telas pré-login (entrar, criar conta,
 * esqueci/redefinir/definir senha): capa com logo e frase à esquerda e conteúdo à
 * direita. Em tela estreita a capa vira uma faixa no alto.
 * O CSS é escopado em `.apollo-login` e usa os tokens do tema do app.
 */
export function ApolloLoginShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="apollo-login">
      <aside className="alogin-painel">
        <p className="sr-only">ApolloPlan. Quem faz o quê, até quando.</p>
      </aside>
      <main className="alogin-coluna">
        <div className="alogin-conteudo">{children}</div>
      </main>
    </div>
  );
}

export function ApolloLoginTitulo({ children }: { children: React.ReactNode }) {
  return <h1 className="alogin-titulo">{children}</h1>;
}

export function ApolloLoginRodape() {
  const { t } = useTranslation();
  return (
    <>
      {/* Texto puro, sem links — igual ao Desk e ao Mail: as páginas de Termos e
          Privacidade ainda não existem no site, e link quebrado no login é pior. */}
      <p className="alogin-legal">Ao continuar, você concorda com os Termos de Uso e a Política de Privacidade.</p>
      <p className="alogin-assinatura">ApolloPlan</p>
      {/* APOLLO-541: aviso da AGPL-3.0 (seção 13). Some se a build não trouxer a URL. */}
      {SOURCE_CODE_URL && (
        <p className="alogin-fonte" data-testid="apollo-source-code-login">
          {t("login_free_software_notice")}{" "}
          <a href={SOURCE_CODE_URL} target="_blank" rel="noopener noreferrer">
            {t("login_source_code_link")}
          </a>
        </p>
      )}
    </>
  );
}

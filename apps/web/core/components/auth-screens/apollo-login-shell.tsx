/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import React from "react";
import "@plane/tailwind-config/apollo-login.css";
import "./apollo-login.css";

/*
 * Casca compartilhada por todas as telas pré-login (entrar, criar conta,
 * esqueci/redefinir/definir senha): capa com logo e frase à esquerda e conteúdo à
 * direita. Em tela estreita a capa vira uma faixa no alto.
 * O CSS é escopado em `.apollo-login` e usa os tokens do tema do app.
 * APOLLO-687: o rodapé com Termos, assinatura e código-fonte saiu daqui; os avisos
 * e o link do código-fonte (AGPL-3.0, seção 13) ficam no menu de ajuda do app.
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

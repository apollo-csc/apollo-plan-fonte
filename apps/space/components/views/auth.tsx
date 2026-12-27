/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

// assets
import "@plane/tailwind-config/apollo-login.css";
// components
import { AuthRoot } from "@/components/account/auth-forms";
import { PoweredBy } from "@/components/common/powered-by";
// local imports
import { AuthHeader } from "./header";

export function AuthView() {
  return (
    <div className="apollo-login">
      <aside className="alogin-painel">
        <p className="sr-only">ApolloPlan. Quem faz o quê, até quando.</p>
      </aside>
      <main className="alogin-coluna">
        <AuthHeader />
        <AuthRoot />
      </main>
      <PoweredBy />
    </div>
  );
}

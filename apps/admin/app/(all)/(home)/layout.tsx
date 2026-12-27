/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { useEffect } from "react";
import { observer } from "mobx-react";
import { useRouter } from "next/navigation";
import { Outlet } from "react-router";
// assets
import "@plane/tailwind-config/apollo-login.css";
// hooks
import { useUser } from "@/hooks/store/use-user";

function RootLayout() {
  // router
  const { replace } = useRouter();
  // store hooks
  const { isUserLoggedIn } = useUser();

  useEffect(() => {
    if (isUserLoggedIn === true) replace("/general");
  }, [replace, isUserLoggedIn]);

  return (
    <div className="apollo-login">
      <aside className="alogin-painel">
        <p className="sr-only">ApolloPlan. Quem faz o quê, até quando.</p>
      </aside>
      <main className="alogin-coluna">
        <Outlet />
      </main>
    </div>
  );
}

export default observer(RootLayout);

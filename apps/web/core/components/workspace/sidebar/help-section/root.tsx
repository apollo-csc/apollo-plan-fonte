/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import React, { useState } from "react";
import { observer } from "mobx-react";
import { Code, HelpCircle, User } from "lucide-react";
import { SOURCE_CODE_URL } from "@plane/constants";
import { useTranslation } from "@plane/i18n";
import { PageIcon } from "@plane/propel/icons";
// ui
import { CustomMenu } from "@plane/ui";
// components
import { AppSidebarItem } from "@/components/sidebar/sidebar-item";
// hooks
import { usePowerK } from "@/hooks/store/use-power-k";
// plane web components
import { PlaneVersionNumber } from "@/plane-web/components/global";

export const HelpMenuRoot = observer(function HelpMenuRoot() {
  // store hooks
  const { t } = useTranslation();
  const { toggleShortcutsListModal } = usePowerK();
  // states
  const [isNeedHelpOpen, setIsNeedHelpOpen] = useState(false);

  // APOLLO-687: o CustomMenu cancela a ação padrão de todo clique interno, então um <a href> solto
  // não navega. O link abre por window.open, como o item "Código-fonte" do menu.
  const abrirCodigoFonte = (e: React.MouseEvent | React.KeyboardEvent) => {
    e.preventDefault();
    window.open(SOURCE_CODE_URL, "_blank", "noopener,noreferrer");
  };

  return (
    <>
      <CustomMenu
        customButton={
          <AppSidebarItem
            variant="button"
            item={{
              icon: <HelpCircle className="size-5" />,
              isActive: isNeedHelpOpen,
            }}
          />
        }
        // customButtonClassName="relative grid place-items-center rounded-md p-1.5 outline-none"
        menuButtonOnClick={() => !isNeedHelpOpen && setIsNeedHelpOpen(true)}
        onMenuClose={() => setIsNeedHelpOpen(false)}
        placement="bottom-end"
        maxHeight="lg"
        // APOLLO-687: mais altura só neste menu, para os avisos do fim não ficarem cortados.
        optionsClassName="max-h-[min(24rem,80vh)]!"
        closeOnSelect
      >
        <CustomMenu.MenuItem onClick={() => window.open("https://apollosolution.com.br", "_blank")}>
          <div className="flex items-center gap-x-2 rounded-sm text-11">
            <PageIcon className="h-3.5 w-3.5 text-secondary" height={14} width={14} />
            <span className="text-11">{t("documentation")}</span>
          </div>
        </CustomMenu.MenuItem>
        <CustomMenu.MenuItem onClick={() => window.open("mailto:support@apollosolution.com.br", "_blank")}>
          <div className="flex items-center gap-x-2 rounded-sm text-11">
            <User className="h-3.5 w-3.5 text-secondary" size={14} />
            <span className="text-11">{t("contact_sales")}</span>
          </div>
        </CustomMenu.MenuItem>
        {/* APOLLO-541: código-fonte da versão em produção (AGPL-3.0, seção 13), para todo usuário logado */}
        {SOURCE_CODE_URL && (
          <CustomMenu.MenuItem onClick={() => window.open(SOURCE_CODE_URL, "_blank", "noopener,noreferrer")}>
            <div className="flex items-center gap-x-2 rounded-sm text-11" data-testid="apollo-source-code-help">
              <Code className="h-3.5 w-3.5 text-secondary" size={14} />
              <span className="text-11">{t("source_code_agpl")}</span>
            </div>
          </CustomMenu.MenuItem>
        )}
        <div className="my-1 border-t border-subtle" />
        <CustomMenu.MenuItem>
          <button
            type="button"
            onClick={() => toggleShortcutsListModal(true)}
            className="justify-sbg-layer-211 flex w-full items-center hover:bg-layer-1"
          >
            <span className="text-11">{t("keyboard_shortcuts")}</span>
          </button>
        </CustomMenu.MenuItem>
        {/* Apollo: white-label — "O que há de novo?" (changelog do fornecedor) e "Forum" removidos */}
        <div className="mt-1 border-t border-subtle px-1 pt-2 text-11 text-secondary">
          <PlaneVersionNumber />
        </div>
        {/* APOLLO-687: avisos que saíram da tela de entrada. O link do código-fonte (AGPL-3.0, seção 13)
            segue aqui e no item acima, para todo usuário logado. */}
        <div
          className="mt-2 max-w-52 space-y-1 border-t border-subtle px-1 pt-2 text-11 whitespace-normal text-secondary"
          data-testid="apollo-avisos-ajuda"
        >
          <p>{t("terms_privacy_notice")}</p>
          {SOURCE_CODE_URL && (
            <p>
              {t("login_free_software_notice")}{" "}
              <a
                href={SOURCE_CODE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-link-primary underline"
                onClick={abrirCodigoFonte}
                onKeyDown={(e) => {
                  if (e.key !== "Enter") return;
                  e.stopPropagation();
                  abrirCodigoFonte(e);
                }}
              >
                {t("login_source_code_link")}
              </a>
            </p>
          )}
        </div>
      </CustomMenu>
    </>
  );
});

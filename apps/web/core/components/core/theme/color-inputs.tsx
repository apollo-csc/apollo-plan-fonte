/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { observer } from "mobx-react";
import type { Control } from "react-hook-form";
import { Controller } from "react-hook-form";
// plane imports
import type { IUserTheme } from "@plane/types";
import { InputColorPicker } from "@plane/ui";
import { getContrastRatio, hexToRgb } from "@plane/utils";

/* A cor é livre: a letra do campo fica branca ou quase preta, a que der mais contraste sobre ela */
const corDoTextoSobre = (cor: string | undefined): string => {
  const hex = (cor ?? "").trim().replace(/^#([a-f\d])([a-f\d])([a-f\d])$/i, "#$1$1$2$2$3$3");
  if (!/^#[a-f\d]{6}$/i.test(hex)) return "var(--txt-primary)";
  const fundo = hexToRgb(hex);
  const branco = getContrastRatio(fundo, { r: 255, g: 255, b: 255 });
  const escuro = getContrastRatio(fundo, { r: 10, g: 10, b: 10 });
  return branco >= escuro ? "#ffffff" : "#0a0a0a";
};

type Props = {
  control: Control<IUserTheme>;
};

export const CustomThemeColorInputs = observer(function CustomThemeColorInputs(props: Props) {
  const { control } = props;

  const handleValueChange = (val: string | undefined, onChange: (...args: unknown[]) => void) => {
    let hex = val;
    // prepend a hashtag if it doesn't exist
    if (val && val[0] !== "#") hex = `#${val}`;
    onChange(hex);
  };

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {/* Neutral Color */}
      <div className="flex flex-col gap-2">
        <h3 className="text-body-sm-medium">
          Neutral color<span className="text-danger-primary">*</span>
        </h3>
        <div className="w-full">
          <Controller
            control={control}
            name="background"
            rules={{
              required: "A cor neutra é obrigatória",
              pattern: {
                value: /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/,
                message: "Informe um código hexadecimal válido",
              },
            }}
            render={({ field: { value, onChange } }) => (
              <InputColorPicker
                name="background"
                value={value}
                onChange={(val) => handleValueChange(val, onChange)}
                placeholder="#202020"
                className="w-full placeholder:text-placeholder"
                style={{
                  backgroundColor: value,
                  color: corDoTextoSobre(value),
                }}
                hasError={false}
              />
            )}
          />
        </div>
      </div>
      {/* Brand Color */}
      <div className="flex flex-col gap-2">
        <h3 className="text-body-sm-medium">
          Brand color<span className="text-danger-primary">*</span>
        </h3>
        <div className="w-full">
          <Controller
            control={control}
            name="primary"
            rules={{
              required: "A cor da marca é obrigatória",
              pattern: {
                value: /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/,
                message: "Informe um código hexadecimal válido",
              },
            }}
            render={({ field: { value, onChange } }) => (
              <InputColorPicker
                name="primary"
                value={value}
                onChange={(val) => handleValueChange(val, onChange)}
                placeholder="#1638d6"
                className="w-full placeholder:text-placeholder"
                style={{
                  backgroundColor: value,
                  color: corDoTextoSobre(value),
                }}
                hasError={false}
              />
            )}
          />
        </div>
      </div>
    </div>
  );
});

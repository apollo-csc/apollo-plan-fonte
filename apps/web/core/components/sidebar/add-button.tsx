/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { Button } from "@plane/propel/button";

type Props = React.ComponentProps<"button"> & {
  label: React.ReactNode;
  onClick: () => void;
  variant?: "primary" | "secondary";
};

export function SidebarAddButton(props: Props) {
  const { label, onClick, disabled, variant = "secondary", ...rest } = props;
  return (
    <Button
      variant={variant}
      size={"xl"}
      className="w-full justify-start"
      onClick={onClick}
      disabled={disabled}
      {...rest}
    >
      {label}
    </Button>
  );
}

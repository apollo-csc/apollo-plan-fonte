/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { cn } from "@plane/utils";
// helpers
import { getCoverImageDisplayURL } from "@/helpers/cover-image.helper";

type TCoverImageProps = {
  /** The cover image URL - can be static, uploaded, or external */
  src: string | null | undefined;
  /** Alt text for the image */
  alt?: string;
  /** Additional className for the image or skeleton */
  className?: string;
  /** Whether to show default image when src is null/undefined. If false, shows loading skeleton */
  showDefaultWhenEmpty?: boolean;
  /** Image to show instead of the default gradient when there is no cover */
  fallbackUrl?: string;
} & React.ComponentProps<"img">;

/**
 * A reusable cover image component that handles:
 * - Loading states with skeleton
 * - Static images (local assets)
 * - Uploaded images (processed through getFileURL)
 * - External URLs
 * - Soft blue gradient when there is no custom cover
 */
export function CoverImage(props: TCoverImageProps) {
  const { src, alt = "Imagem de capa", className, showDefaultWhenEmpty = false, fallbackUrl, ...restProps } = props;

  // Apollo: sem capa personalizada, degradê azul suave. `undefined` sem showDefaultWhenEmpty ainda é carregamento.
  if (!src && !fallbackUrl) {
    if (src === undefined && !showDefaultWhenEmpty) {
      return <div className={cn("animate-pulse bg-layer-2", className)} />;
    }
    return <div role="img" aria-label={alt} className={cn("apollo-capa-padrao", className)} />;
  }

  const displayUrl = getCoverImageDisplayURL(src, fallbackUrl ?? "");

  return <img src={displayUrl} alt={alt} className={cn("object-cover", className)} {...restProps} />;
}

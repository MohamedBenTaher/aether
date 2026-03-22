import { createElement } from "react";

/** Iconify web component (loaded via script in index.html). */
export function Icon({
  icon,
  width = 20,
  className,
}: {
  icon: string;
  width?: number | string;
  className?: string;
}) {
  return createElement("iconify-icon", {
    icon,
    width: String(width),
    ...(className ? { class: className } : {}),
  });
}

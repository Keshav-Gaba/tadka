import { createCn } from "cn/config";

/**
 * Class merger that knows our custom type scale and radii (globals.css @theme).
 * Without this, `text-body-lg` (a size) is treated as a colour and silently
 * removes `text-primary-foreground` from the same element.
 */
export const cn = createCn({
  extend: {
    theme: {
      text: [
        "caption", "small", "body", "body-lg", "title", "h2", "h1",
        "step", "step-narrow", "timer",
      ],
      radius: ["chip", "button", "card", "sheet"],
    },
  },
});

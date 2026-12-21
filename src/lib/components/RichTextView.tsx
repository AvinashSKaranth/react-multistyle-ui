import { useMemo } from "react";
import type { HTMLAttributes } from "react";
import { cn } from "../utils/cn";
import { sanitizeHtml } from "../utils/sanitize";

export interface RichTextViewProps extends HTMLAttributes<HTMLDivElement> {
  html?: string | null;
}

export function RichTextView({ html = "", className = "", ...rest }: RichTextViewProps) {
  const safeHtml = useMemo(() => sanitizeHtml(html), [html]);
  return (
    <div
      className={cn("s-richtext-view", className)}
      dangerouslySetInnerHTML={{ __html: safeHtml }}
      {...rest}
    />
  );
}

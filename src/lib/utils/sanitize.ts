// Zero-dependency HTML sanitizer for rich text (TextEditor) output.
const ALLOWED_TAGS = new Set([
  "a", "b", "blockquote", "br", "code", "dd", "del", "div", "dl", "dt",
  "em", "figcaption", "figure", "h1", "h2", "h3", "h4", "h5", "h6", "hr",
  "i", "img", "li", "mark", "ol", "p", "pre", "s", "small", "span",
  "strong", "sub", "sup", "table", "tbody", "td", "tfoot", "th", "thead",
  "tr", "u", "ul",
]);

const DROP_TAGS = new Set([
  "script", "style", "iframe", "object", "embed", "svg", "math",
  "template", "noscript", "form", "input", "textarea", "select", "button",
]);

const ALLOWED_ATTRS: Record<string, Set<string>> = {
  "*": new Set(["class", "title", "dir", "lang"]),
  a: new Set(["href", "target", "rel"]),
  img: new Set(["src", "alt", "width", "height", "loading"]),
  td: new Set(["colspan", "rowspan", "scope"]),
  th: new Set(["colspan", "rowspan", "scope"]),
  ol: new Set(["start", "type"]),
};

const SAFE_URL = /^(?:https?:|mailto:|tel:|\/|\.\/|\.\.\/|#)/i;
const SAFE_DATA_IMAGE = /^data:image\/(?:png|jpe?g|gif|webp);base64,/i;

function isSafeUrl(val: string, attr: string): boolean {
  const s = String(val || "").replace(/[\u0000-\u0020]+/g, "");
  if (!s) return false;
  if (attr === "src" && SAFE_DATA_IMAGE.test(s)) return true;
  if (/^[a-z][a-z0-9+.-]*:/i.test(s)) return SAFE_URL.test(s);
  return true;
}

function escapeHtml(s: string): string {
  return String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[c] ?? c);
}

function cleanNode(node: ParentNode): void {
  const children = Array.from(node.childNodes || []);
  for (const child of children) {
    if (child.nodeType === 8) {
      child.remove();
      continue;
    }
    if (child.nodeType !== 1) continue;
    const el = child as Element;
    const tag = el.tagName.toLowerCase();
    if (DROP_TAGS.has(tag)) {
      el.remove();
      continue;
    }
    cleanNode(el);
    if (!ALLOWED_TAGS.has(tag)) {
      while (el.firstChild) el.parentNode?.insertBefore(el.firstChild, el);
      el.remove();
      continue;
    }
    const tagAttrs = ALLOWED_ATTRS[tag];
    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase();
      if (name.startsWith("on") || (!ALLOWED_ATTRS["*"].has(name) && !(tagAttrs && tagAttrs.has(name)))) {
        el.removeAttribute(attr.name);
        continue;
      }
      if ((name === "href" || name === "src") && !isSafeUrl(attr.value, name)) {
        el.removeAttribute(attr.name);
      }
    }
    if (tag === "a" && el.getAttribute("target") === "_blank") {
      el.setAttribute("rel", "noopener noreferrer");
    }
  }
}

/** Sanitize HTML string (e.g. TextEditor output) before rendering. */
export function sanitizeHtml(html: string | null | undefined): string {
  if (html == null || html === "") return "";
  const input = String(html);
  if (typeof DOMParser === "undefined") return escapeHtml(input);
  const parsed = new DOMParser().parseFromString(input, "text/html");
  cleanNode(parsed.body);
  return parsed.body.innerHTML;
}

/** Basic English singularization fallback for CrudView labels. */
export function singularize(word: string | null | undefined): string {
  const s = String(word || "").trim();
  if (!s) return "Item";
  if (/[^aeiou]ies$/i.test(s)) return s.slice(0, -3) + (s.endsWith("IES") ? "Y" : "y");
  if (/(?:ss|us|is)$/i.test(s)) return s;
  if (/(?:ch|sh|x|z|ss)es$/i.test(s)) return s.slice(0, -2);
  if (/s$/i.test(s) && s.length > 1) return s.slice(0, -1);
  return s;
}

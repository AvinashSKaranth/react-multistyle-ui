import "./chart-styles.css";
import "./mermaid-chart-styles.css";
import { useDefaults } from "../../config";
import { cn } from "../../utils/cn";
import { useEffect, useId, useState } from "react";

export type MermaidTheme = import("mermaid").MermaidConfig["theme"];

export interface MermaidChartProps {
  source?: string;
  title?: string;
  diagramTheme?: MermaidTheme;
  style?: string;
  theme?: string;
  className?: string;
}

let renderQueue: Promise<unknown> = Promise.resolve();

function renderDiagram(
  id: string,
  source: string,
  theme: MermaidTheme,
  signal: AbortSignal
): Promise<string | undefined> {
  const request = renderQueue.then(async () => {
    if (signal.aborted) return undefined;
    const { default: mermaid } = await import("mermaid");
    if (signal.aborted) return undefined;

    const previousConfig = mermaid.mermaidAPI.getSiteConfig();
    mermaid.initialize({
      theme,
      startOnLoad: false,
      securityLevel: "strict",
      suppressErrorRendering: true,
      secure: [...(mermaid.mermaidAPI.defaultConfig?.secure ?? []), "dompurifyConfig"],
    });
    try {
      const { svg } = await mermaid.render(id, source);
      return svg;
    } finally {
      mermaid.initialize(previousConfig);
    }
  });
  // Mermaid shares its site configuration across renders.
  renderQueue = request.then(
    () => {},
    () => {}
  );
  return request;
}

export function MermaidChart({
  source = "",
  title = "",
  diagramTheme,
  style: styleProp,
  theme: themeProp,
  className = "",
}: MermaidChartProps) {
  const instanceId = useId().replace(/:/g, "");
  const d = useDefaults();
  const st = styleProp ?? d.style;
  const th = themeProp ?? d.theme;

  const [domDark, setDomDark] = useState(() =>
    typeof document !== "undefined" ? document.documentElement.classList.contains("dark") : false
  );

  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    const ob = new MutationObserver(() => {
      setDomDark(root.classList.contains("dark"));
    });
    ob.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => ob.disconnect();
  }, []);

  const dark = d.mode === "dark" || (d.mode === "system" && d.systemDark) || domDark;

  const [svg, setSvg] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const text = source.trim();
    const diagramStyle = diagramTheme ?? (dark ? "dark" : "default");
    setSvg("");
    setError("");
    setLoading(!!text);
    if (!text) return;

    const controller = new AbortController();
    const { signal } = controller;

    renderDiagram(`mermaid-diagram-${instanceId}`, text, diagramStyle, signal).then(
      (result) => {
        if (signal.aborted) return;
        setSvg(result ?? "");
        setLoading(false);
      },
      (reason) => {
        if (signal.aborted) return;
        setError(reason?.message ?? "Unable to render the diagram.");
        setLoading(false);
      }
    );

    return () => controller.abort();
  }, [source, diagramTheme, dark, instanceId]);

  return (
    <figure
      className={cn(
        "s-chart",
        `s-chart-${st}`,
        "s-mermaid-chart",
        `s-mermaid-chart-${st}`,
        `theme-${th}`,
        className
      )}
      aria-label={title || "Mermaid diagram"}
      aria-busy={loading}
    >
      {title ? <figcaption>{title}</figcaption> : null}
      {error ? (
        <p className="s-mermaid-chart-error" role="alert">
          {error}
        </p>
      ) : loading ? (
        <p role="status">Rendering diagram…</p>
      ) : svg ? (
        <div className="s-mermaid-chart-diagram" dangerouslySetInnerHTML={{ __html: svg }} />
      ) : (
        <p>No diagram source.</p>
      )}
    </figure>
  );
}

import { headerHeight, nodeHeight, nodeWidth, portHeight } from "../../graph/geometry.js";
import { cn } from "../../utils/cn";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";

export interface GraphPort {
  id: string;
  label: string;
  type: string;
}

export interface GraphNodePorts {
  inputs: GraphPort[];
  outputs: GraphPort[];
}

export interface GraphNodeData {
  id: string;
  type: string;
  title: string;
  x: number;
  y: number;
  width?: number;
  height?: number;
  data: Record<string, unknown>;
  graph?: any;
}

export interface GraphNodeDefinition {
  title?: string;
  tone?: string;
  category?: string;
  fields?: Array<{ key: string; label?: string; type?: string; options?: string[] }>;
}

export interface GraphNodeProps {
  node: GraphNodeData;
  ports: GraphNodePorts;
  definition?: GraphNodeDefinition;
  selected: boolean;
  pending: { source: string; sourcePort: string } | null;
  onMove: (event: PointerEvent<HTMLButtonElement>, node: GraphNodeData) => void;
  onSelect: (id: string) => void;
  onOpen: (node: GraphNodeData) => void;
  onPort: (event: PointerEvent<HTMLButtonElement>, nodeId: string, side: "input" | "output", portId: string) => void;
  onPortKey: (event: React.MouseEvent<HTMLButtonElement>, nodeId: string, side: "input" | "output", portId: string) => void;
  onNudge: (event: KeyboardEvent<HTMLButtonElement>, node: GraphNodeData) => void;
}

export function GraphNode({
  node,
  ports,
  definition,
  selected,
  pending,
  onMove,
  onSelect,
  onOpen,
  onPort,
  onPortKey,
  onNudge,
}: GraphNodeProps) {
  const type = definition?.tone ?? "graph";
  const summary =
    node.type === "subgraph"
      ? `${((node.graph as { nodes?: unknown[] } | undefined)?.nodes?.length ?? 0)} nodes`
      : definition?.fields?.[0]?.key === "value"
        ? JSON.stringify(node.data?.value)
        : "";

  const style = {
    left: `${node.x}px`,
    top: `${node.y}px`,
    width: `${nodeWidth}px`,
    height: `${nodeHeight(ports)}px`,
    "--graph-header": `${headerHeight}px`,
    "--graph-port": `${portHeight}px`,
  } as CSSProperties;

  const symbol =
    type === "condition"
      ? "◇"
      : type === "number"
        ? "#"
        : type === "text"
          ? "Aa"
          : type === "graph"
            ? "⌘"
            : type === "event"
              ? "▶"
              : "ƒ";

  return (
    <div className={cn("s-graph-node", selected && "selected")} data-tone={type} style={style}>
      <div className="s-graph-node-bar">
        <button
          type="button"
          className="s-graph-node-title"
          aria-label={`Select ${node.title}`}
          aria-pressed={selected}
          onPointerDown={(event) => onMove(event, node)}
          onClick={() => onSelect(node.id)}
          onKeyDown={(event) => onNudge(event, node)}
          onDoubleClick={() => {
            if (node.graph) onOpen(node);
          }}
        >
          <span className="s-graph-node-symbol" aria-hidden="true">
            {symbol}
          </span>
          <span title={node.title}>{node.title}</span>
        </button>
        {node.graph ? (
          <button
            type="button"
            className="s-graph-node-open"
            title="Open subgraph"
            aria-label={`Open ${node.title}`}
            onClick={() => onOpen(node)}
          >
            ↗
          </button>
        ) : null}
      </div>
      <div className="s-graph-ports">
        {(["input", "output"] as const).map((side) => (
          <div key={side} className="s-graph-port-column" data-side={side}>
            {(side === "input" ? ports.inputs : ports.outputs).map((port) => {
              const isPending =
                side === "output" && pending?.source === node.id && pending.sourcePort === port.id;
              return (
                <button
                  key={port.id}
                  type="button"
                  className={cn("s-graph-port", isPending && "pending")}
                  data-port-side={side}
                  data-node={node.id}
                  data-port={port.id}
                  data-type={port.type}
                  aria-label={`${node.title} ${side}: ${port.label}`}
                  title={`${port.label} (${port.type})`}
                  onPointerDown={(event) => onPort(event, node.id, side, port.id)}
                  onClick={(event) => onPortKey(event, node.id, side, port.id)}
                >
                  <span>{port.label}</span>
                </button>
              );
            })}
          </div>
        ))}
        {summary ? (
          <span className="s-graph-node-summary" title={summary}>
            {summary}
          </span>
        ) : null}
      </div>
    </div>
  );
}

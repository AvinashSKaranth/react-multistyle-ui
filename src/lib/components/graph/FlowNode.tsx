import { flowPortPoint, flowShape, nodeSize } from "../../graph/geometry.js";
import { cn } from "../../utils/cn";
import type { KeyboardEvent, MouseEvent, PointerEvent } from "react";
import type { GraphNodeData, GraphNodeDefinition, GraphNodePorts } from "./GraphNode";

export interface FlowNodeProps {
  node: GraphNodeData;
  ports: GraphNodePorts;
  definition?: GraphNodeDefinition;
  direction: "horizontal" | "vertical";
  selected: boolean;
  pending: { source: string; sourcePort: string } | null;
  onMove: (event: PointerEvent<HTMLButtonElement>, node: GraphNodeData) => void;
  onSelect: (id: string) => void;
  onOpen: (node: GraphNodeData) => void;
  onPort: (event: PointerEvent<HTMLButtonElement>, nodeId: string, side: "input" | "output", portId: string) => void;
  onPortKey: (event: MouseEvent<HTMLButtonElement>, nodeId: string, side: "input" | "output", portId: string) => void;
  onNudge: (event: KeyboardEvent<HTMLButtonElement>, node: GraphNodeData) => void;
  onResize: (event: PointerEvent<HTMLButtonElement>, node: GraphNodeData, size: { width: number; height: number }) => void;
  onResizeKey: (event: KeyboardEvent<HTMLButtonElement>, node: GraphNodeData, size: { width: number; height: number }) => void;
}

export function FlowNode({
  node,
  ports,
  definition,
  direction,
  selected,
  pending,
  onMove,
  onSelect,
  onOpen,
  onPort,
  onPortKey,
  onNudge,
  onResize,
  onResizeKey,
}: FlowNodeProps) {
  const size = nodeSize(node, ports, true);
  const { width, height } = size;
  const shape = flowShape(node.type);

  return (
    <div
      className={cn("s-graph-node s-flow-node", selected && "selected")}
      data-tone={definition?.tone ?? "graph"}
      data-shape={shape}
      style={{
        left: `${node.x}px`,
        top: `${node.y}px`,
        width: `${width}px`,
        height: `${height}px`,
      }}
    >
      <svg className="s-flow-outline" viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
        {shape === "decision" ? (
          <polygon points={`${width / 2},1 ${width - 1},${height / 2} ${width / 2},${height - 1} 1,${height / 2}`} />
        ) : shape === "io" ? (
          <polygon points={`19,1 ${width - 1},1 ${width - 19},${height - 1} 1,${height - 1}`} />
        ) : shape === "message" ? (
          <>
            <path d={`M1 1 H${width - 18} L${width - 1} 18 V${height - 1} H1 Z`} />
            <path className="s-flow-outline-detail" d={`M${width - 18} 1 V18 H${width - 1}`} />
          </>
        ) : (
          <>
            <rect
              x="1"
              y="1"
              width={width - 2}
              height={height - 2}
              rx={shape === "terminator" ? height / 2 : 3}
            />
            {shape === "subprocess" ? (
              <path
                className="s-flow-outline-detail"
                d={`M11 1 V${height - 1} M${width - 11} 1 V${height - 1}`}
              />
            ) : null}
          </>
        )}
      </svg>

      <button
        type="button"
        className="s-flow-title"
        aria-label={`Select ${node.title}`}
        aria-pressed={selected}
        onPointerDown={(event) => onMove(event, node)}
        onClick={() => onSelect(node.id)}
        onKeyDown={(event) => onNudge(event, node)}
        onDoubleClick={() => {
          if (node.graph) onOpen(node);
        }}
      >
        <span title={node.title}>{node.title}</span>
        {shape === "message" && node.data?.text ? (
          <small title={String(node.data.text)}>{String(node.data.text)}</small>
        ) : null}
      </button>

      {node.graph ? (
        <button
          type="button"
          className="s-flow-open"
          title="Open subgraph"
          aria-label={`Open ${node.title}`}
          onClick={() => onOpen(node)}
        >
          ↗
        </button>
      ) : null}

      {(["input", "output"] as const).map((side) =>
        (side === "input" ? ports.inputs : ports.outputs).map((port, index) => {
          const point = flowPortPoint(node, ports, index, side, direction);
          const isPending =
            side === "output" && pending?.source === node.id && pending.sourcePort === port.id;
          return (
            <button
              key={`${side}-${port.id}`}
              type="button"
              className={cn("s-flow-port", isPending && "pending")}
              data-port-side={side}
              data-node={node.id}
              data-port={port.id}
              data-type={port.type}
              style={{
                left: `${point.x - node.x}px`,
                top: `${point.y - node.y}px`,
              }}
              aria-label={`${node.title} ${side}: ${port.label}`}
              title={port.label}
              onPointerDown={(event) => onPort(event, node.id, side, port.id)}
              onClick={(event) => onPortKey(event, node.id, side, port.id)}
            />
          );
        })
      )}

      {selected ? (
        <button
          type="button"
          className="s-flow-resize"
          aria-label={`Resize ${node.title}`}
          title="Drag or use the arrow keys to resize"
          onPointerDown={(event) => onResize(event, node, size)}
          onKeyDown={(event) => onResizeKey(event, node, size)}
        />
      ) : null}
    </div>
  );
}

import "./graph-editor-styles.css";
import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent, MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent, ReactNode } from "react";
import { useDefaults } from "../config";
import { cn } from "../utils/cn";
import {
  graphNodeTypes,
  createGraph,
  createGraphNode,
  connectGraphNodes,
  edgeStyles,
  orientFlowGraph,
  parseGraph,
  pruneGraphEdges,
} from "../graph/index.js";
import { getDefinition, getPorts } from "../graph/node-types.js";
import {
  arrowPath,
  constrainFlowSize,
  flowPortPoint,
  flowShape,
  flowSizeLimit,
  graphBounds,
  nodeSize,
  portPoint,
  wirePath,
} from "../graph/geometry.js";
import { flowDraft, flowObstacles, routeFlowWire } from "../graph/flow-routing.js";
import { GraphNode } from "./graph/GraphNode";
import type { GraphNodeData, GraphNodeDefinition, GraphNodePorts } from "./graph/GraphNode";
import { FlowNode } from "./graph/FlowNode";

export interface GraphEdge {
  id: string;
  source: string;
  sourcePort: string;
  target: string;
  targetPort: string;
  style?: "curve" | "straight" | "orthogonal";
}

export interface GraphData {
  id?: string;
  version: number;
  title: string;
  direction?: "horizontal" | "vertical";
  nodes: GraphNodeData[];
  edges: GraphEdge[];
}

export interface GraphEditorHandle {
  embedGraph: (embedded: GraphData) => void;
}

export interface GraphEditorProps {
  graph?: GraphData;
  defaultGraph?: GraphData;
  onGraphChange?: (graph: GraphData) => void;
  nodeTypes?: Record<string, GraphNodeDefinition>;
  mode?: "blueprint" | "flowchart" | "all";
  edgeStyle?: "curve" | "straight" | "orthogonal";
  style?: string;
  theme?: string;
  className?: string;
  inspectorFooter?: ReactNode;
}

const PORT_TYPES = ["any", "number", "text", "boolean", "flow"];
const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

interface GestureState {
  kind: "pan" | "palette" | "move" | "resize" | "connect";
  element: HTMLElement;
  id: number;
  x: number;
  y: number;
  origin?: any;
  position?: any;
  type?: string;
  dragging?: boolean;
  node?: string;
  source?: string;
  sourcePort?: string;
}

export const GraphEditor = forwardRef<GraphEditorHandle, GraphEditorProps>(function GraphEditor(
  {
    graph: graphProp,
    defaultGraph,
    onGraphChange,
    nodeTypes = {},
    mode = "all",
    edgeStyle,
    style: styleProp,
    theme: themeProp,
    className = "",
    inspectorFooter,
  },
  ref
) {
  const d = useDefaults();
  const st = styleProp ?? d.style;
  const th = themeProp ?? d.theme;

  const [internalGraph, setInternalGraph] = useState<GraphData>(() => defaultGraph ?? (createGraph() as GraphData));
  const graph = graphProp !== undefined ? graphProp : internalGraph;

  const diagram = mode === "flowchart";
  const defaultEdgeStyle = edgeStyle ?? (diagram ? "orthogonal" : "curve");
  const definitions = useMemo(() => ({ ...graphNodeTypes, ...nodeTypes }) as Record<string, any>, [nodeTypes]);

  const [query, setQuery] = useState("");
  const [activePath, setActivePath] = useState<string[]>([]);
  const [selection, setSelection] = useState<{ kind: "node" | "edge"; id: string } | null>(null);
  const [pending, setPending] = useState<{ source: string; sourcePort: string } | null>(null);
  const [gesture, setGesture] = useState<GestureState | null>(null);
  const [message, setMessage] = useState("");
  const [past, setPast] = useState<GraphData[]>([]);
  const [future, setFuture] = useState<GraphData[]>([]);
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0);
  const [view, setView] = useState({ x: 0, y: 0, zoom: 1 });

  const rootRef = useRef<HTMLDivElement | null>(null);
  const surfaceRef = useRef<HTMLDivElement | null>(null);
  const historyGraphRef = useRef<GraphData | null>(graph);
  const hasSizedRef = useRef(false);

  const levels = useMemo(() => {
    const trail: Array<{ title: string; graph: GraphData }> = [{ title: graph.title, graph }];
    for (const id of activePath) {
      const node = trail[trail.length - 1].graph.nodes.find((item) => item.id === id);
      if (!node?.graph) break;
      trail.push({ title: node.title, graph: node.graph as GraphData });
    }
    return trail;
  }, [graph, activePath]);

  const current = levels[levels.length - 1].graph;
  const direction: "horizontal" | "vertical" = diagram ? current.direction ?? "horizontal" : "horizontal";
  const selectedNode =
    selection?.kind === "node" ? current.nodes.find((node) => node.id === selection.id) : undefined;
  const selectedEdge =
    selection?.kind === "edge" ? current.edges.find((edge) => edge.id === selection.id) : undefined;
  const selectedDefinition = selectedNode ? getDefinition(selectedNode.type, definitions) : undefined;
  const selectedSize =
    selectedNode && diagram ? nodeSize(selectedNode as any, getPorts(selectedNode as any, definitions), true) : undefined;

  const portTypeOptions = useMemo(
    () =>
      [
        ...new Set(
          [
            ...PORT_TYPES,
            ...Object.values(definitions).flatMap((def: any) =>
              [...(def.inputs ?? []), ...(def.outputs ?? [])].map((port: any) => port.type)
            ),
            selectedNode?.data?.portType,
          ].filter(Boolean)
        ),
      ] as string[],
    [definitions, selectedNode]
  );

  const categoryGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const entries = Object.entries(definitions).filter(([, definition]: [string, any]) => {
      const category = definition.category ?? "Custom";
      const visible =
        mode === "all" ||
        category === "Graphs" ||
        (mode === "flowchart" ? category === "Flowchart" : category !== "Flowchart");
      return visible && `${definition.title} ${category}`.toLowerCase().includes(q);
    });
    const groups = new Map<string, Array<[string, any]>>();
    for (const entry of entries) {
      const category = entry[1].category ?? "Custom";
      if (!groups.has(category)) groups.set(category, []);
      groups.get(category)!.push(entry);
    }
    return [...groups];
  }, [definitions, mode, query]);

  const nodes = useMemo(
    () =>
      current.nodes.map((node) => ({
        node,
        ports: getPorts(node as any, definitions) as GraphNodePorts,
      })),
    [current.nodes, definitions]
  );

  const drawnNodes = useMemo(
    () =>
      nodes.map((item) =>
        (gesture?.kind === "move" || gesture?.kind === "resize") && gesture.node === item.node.id
          ? { ...item, node: { ...item.node, ...gesture.position } }
          : item
      ),
    [nodes, gesture]
  );

  const byId = useMemo(() => new Map(drawnNodes.map((item) => [item.node.id, item])), [drawnNodes]);
  const bounds = useMemo(() => graphBounds(drawnNodes, diagram), [drawnNodes, diagram]);
  const obstacles = useMemo(
    () =>
      defaultEdgeStyle === "orthogonal" || current.edges.some((edge) => edge.style === "orthogonal")
        ? flowObstacles(drawnNodes, direction, diagram)
        : [],
    [defaultEdgeStyle, current.edges, drawnNodes, direction, diagram]
  );
  const obstaclesById = useMemo(() => new Map(obstacles.map((rect: any) => [rect.id, rect])), [obstacles]);
  const mapScale = Math.min(122 / (bounds.width + 30), 66 / (bounds.height + 30));
  const mapView = {
    x: (144 - bounds.width * mapScale) / 2 - bounds.x * mapScale,
    y: (86 - bounds.height * mapScale) / 2 - bounds.y * mapScale,
  };

  const location = useCallback(
    (id: string, port: string, side: "input" | "output") => {
      const item = byId.get(id);
      const index = item?.ports[side === "input" ? "inputs" : "outputs"].findIndex((c) => c.id === port);
      if (index === undefined || index < 0 || !item) return undefined;
      return diagram
        ? flowPortPoint(item.node, item.ports, index, side, direction)
        : portPoint(item.node, index, side);
    },
    [byId, diagram, direction]
  );

  function directPath(start: { x: number; y: number }, end: { x: number; y: number }, style: string) {
    return style === "straight" ? `M ${start.x} ${start.y} L ${end.x} ${end.y}` : wirePath(start, end, direction);
  }

  const wires = useMemo(
    () =>
      current.edges.flatMap((edge) => {
        const start = location(edge.source, edge.sourcePort, "output");
        const end = location(edge.target, edge.targetPort, "input");
        if (!start || !end) return [];
        const sourceItem = byId.get(edge.source);
        if (!sourceItem) return [];
        const output = sourceItem.ports.outputs.find((port) => port.id === edge.sourcePort);
        if (!output) return [];
        const edgeSt = edge.style ?? defaultEdgeStyle;
        const route =
          edgeSt === "orthogonal"
            ? routeFlowWire(start, end, obstaclesById.get(edge.source), obstaclesById.get(edge.target), obstacles, direction)
            : { path: directPath(start, end, edgeSt), label: { x: start.x + 8, y: start.y - 10 } };
        return [
          {
            edge,
            path: route.path,
            type: output.type,
            arrow: (arrowPath as any)(end, direction, edgeSt === "straight" ? start : undefined),
            label: diagram && sourceItem.ports.outputs.length > 1 ? { ...route.label, text: output.label } : undefined,
          },
        ];
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [current.edges, location, byId, defaultEdgeStyle, obstaclesById, obstacles, direction, diagram]
  );

  const draft = useMemo(() => {
    if (gesture?.kind !== "connect" || !gesture.source || !gesture.sourcePort || !gesture.position) return undefined;
    const start = location(gesture.source, gesture.sourcePort, "output");
    if (!start) return undefined;
    return defaultEdgeStyle === "orthogonal"
      ? flowDraft(start, gesture.position, direction)
      : directPath(start, gesture.position, defaultEdgeStyle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gesture, location, defaultEdgeStyle, direction]);

  const setGraph = useCallback(
    (next: GraphData) => {
      historyGraphRef.current = next;
      if (graphProp === undefined) setInternalGraph(next);
      onGraphChange?.(next);
    },
    [graphProp, onGraphChange]
  );

  const commit = useCallback(
    (next: GraphData) => {
      setPast((prev) => [...prev.slice(-49), graph]);
      setFuture([]);
      setGraph(next);
      setMessage("");
    },
    [graph, setGraph]
  );

  const replaceLevel = useCallback(
    (update: (level: GraphData) => GraphData, path = activePath.slice(0, levels.length - 1)) => {
      function replace(level: GraphData, index: number): GraphData {
        const id = path[index];
        if (index === path.length) return pruneGraphEdges(update(level) as any, definitions) as GraphData;
        const updated: GraphData = {
          ...level,
          nodes: level.nodes.map((node) =>
            node.id === id ? { ...node, graph: replace(node.graph as GraphData, index + 1) } : node
          ),
        };
        return pruneGraphEdges(updated as any, definitions) as GraphData;
      }
      commit(replace(graph, 0));
    },
    [activePath, levels.length, definitions, commit, graph]
  );

  const resetInteraction = useCallback(() => {
    setGesture((prev) => {
      if (prev?.element?.hasPointerCapture?.(prev.id)) {
        try {
          prev.element.releasePointerCapture(prev.id);
        } catch {
          // ignore
        }
      }
      return null;
    });
    setSelection(null);
    setPending(null);
    setMessage("");
  }, []);

  const fitView = useCallback(() => {
    if (!width || !height) return;
    const zoom = Math.min(1, Math.max(0.18, Math.min((width - 64) / bounds.width, (height - 64) / bounds.height)));
    setView({
      x: width / 2 - (bounds.x + bounds.width / 2) * zoom,
      y: height / 2 - (bounds.y + bounds.height / 2) * zoom,
      zoom,
    });
  }, [width, height, bounds]);

  const zoomAt = useCallback(
    (factor: number, x = width / 2, y = height / 2) => {
      setView((prev) => {
        const zoom = Math.max(0.18, Math.min(2.25, prev.zoom * factor));
        const ratio = zoom / prev.zoom;
        return { x: x - (x - prev.x) * ratio, y: y - (y - prev.y) * ratio, zoom };
      });
    },
    [width, height]
  );

  useEffect(() => {
    const el = surfaceRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect) {
        setWidth(rect.width);
        setHeight(rect.height);
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!width || !height || hasSizedRef.current) return;
    hasSizedRef.current = true;
    fitView();
  }, [width, height, fitView]);

  useEffect(() => {
    if (graph === historyGraphRef.current) return;
    historyGraphRef.current = graph;
    setPast([]);
    setFuture([]);
    resetInteraction();
    setActivePath([]);
    fitView();
  }, [graph, resetInteraction, fitView]);

  useEffect(() => {
    const el = surfaceRef.current;
    if (!el) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const rect = el.getBoundingClientRect();
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? el.clientHeight : 1);
      zoomAt(Math.exp(-delta * 0.0016), event.clientX - rect.left, event.clientY - rect.top);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [zoomAt]);

  function navigate(index: number) {
    setActivePath((prev) => prev.slice(0, index));
    resetInteraction();
    fitView();
    surfaceRef.current?.focus({ preventScroll: true });
  }

  function stepHistory(redo = false) {
    const stack = redo ? future : past;
    if (!stack.length) return;
    const previousDirection = direction;
    if (redo) {
      setFuture((prev) => prev.slice(0, -1));
      setPast((prev) => [...prev, graph]);
    } else {
      setPast((prev) => prev.slice(0, -1));
      setFuture((prev) => [...prev, graph]);
    }
    setGraph(stack[stack.length - 1]);
    resetInteraction();
    if (activePath.length >= levels.length) navigate(levels.length - 1);
    else if (direction !== previousDirection) fitView();
  }

  function setDirectionValue(value: "horizontal" | "vertical") {
    if (value === direction) return;
    resetInteraction();
    replaceLevel((level) => orientFlowGraph(level as any, value) as GraphData);
    fitView();
  }

  function toGraph(clientX: number, clientY: number) {
    const rect = surfaceRef.current!.getBoundingClientRect();
    return { x: (clientX - rect.left - view.x) / view.zoom, y: (clientY - rect.top - view.y) / view.zoom };
  }

  function addNode(type: string, position?: { x: number; y: number }, options: Record<string, any> = {}) {
    const boundary = type === "graph-input" || type === "graph-output";
    const data = boundary && diagram ? { portType: "flow" } : {};
    const node = createGraphNode(type, { data, ...options } as any, definitions) as GraphNodeData;
    if (diagram && node.graph && !options.graph) node.graph = orientFlowGraph(node.graph, direction);
    const size = nodeSize(node as any, getPorts(node as any, definitions), diagram);
    let x = Math.round((position?.x ?? (width / 2 - view.x) / view.zoom) - size.width / 2);
    const dropOffset = diagram ? size.height / 2 : position ? 22 : 40;
    let y = Math.round((position?.y ?? (height / 2 - view.y) / view.zoom) - dropOffset);
    if (!position) {
      while (current.nodes.some((n) => Math.abs(n.x - x) < 18 && Math.abs(n.y - y) < 18)) {
        x += 30;
        y += 30;
      }
    }
    replaceLevel((level) => ({ ...level, nodes: [...level.nodes, { ...node, x, y }] }));
    selectNode(node.id);
  }

  useImperativeHandle(ref, () => ({
    embedGraph(embedded: GraphData) {
      const copy = parseGraph(JSON.stringify(embedded), definitions) as GraphData;
      addNode("subgraph", undefined, { graph: copy, title: copy.title });
    },
  }));

  function selectNode(id: string) {
    setSelection({ kind: "node", id });
    setMessage("");
  }

  function updateNode(id: string, changes: Partial<GraphNodeData>, path?: string[]) {
    replaceLevel(
      (level) => ({
        ...level,
        nodes: level.nodes.map((node) => {
          if (node.id !== id) return node;
          const next = { ...node, ...changes };
          if (next.graph && changes.title) next.graph = { ...(next.graph as GraphData), title: changes.title };
          return next;
        }),
      }),
      path
    );
  }

  function removeSelected() {
    if (!selectedNode && !selectedEdge) return;
    replaceLevel((level) => ({
      ...level,
      nodes: selectedNode ? level.nodes.filter((node) => node.id !== selectedNode.id) : level.nodes,
      edges: selectedEdge ? level.edges.filter((edge) => edge.id !== selectedEdge.id) : level.edges,
    }));
    resetInteraction();
  }

  function openGraph(node: GraphNodeData) {
    if (!node.graph) return;
    setActivePath((prev) => [...prev.slice(0, levels.length - 1), node.id]);
    resetInteraction();
    fitView();
    surfaceRef.current?.focus({ preventScroll: true });
  }

  function capture(event: ReactPointerEvent<HTMLElement>, kind: GestureState["kind"], fields: Partial<GestureState> = {}) {
    const element = event.currentTarget;
    setGesture({ kind, element, id: event.pointerId, x: event.clientX, y: event.clientY, ...fields });
    element.setPointerCapture(event.pointerId);
  }

  function startPan(event: ReactPointerEvent<HTMLDivElement>) {
    if (gesture || event.button > 1 || (event.target as HTMLElement).closest(".s-graph-node, .s-graph-edge-hit")) {
      return;
    }
    resetInteraction();
    surfaceRef.current?.focus({ preventScroll: true });
    capture(event, "pan", { origin: view });
  }

  function startPaletteDrag(event: ReactPointerEvent<HTMLButtonElement>, type: string) {
    if (gesture || event.button !== 0) return;
    capture(event, "palette", { type, dragging: false });
  }

  function startMove(event: ReactPointerEvent<HTMLButtonElement>, node: GraphNodeData) {
    if (gesture || event.button !== 0) return;
    event.stopPropagation();
    event.currentTarget.focus({ preventScroll: true });
    setPending(null);
    selectNode(node.id);
    capture(event, "move", {
      node: node.id,
      origin: { x: node.x, y: node.y },
      position: { x: node.x, y: node.y },
    });
  }

  function startResize(
    event: ReactPointerEvent<HTMLButtonElement>,
    node: GraphNodeData,
    size: { width: number; height: number }
  ) {
    if (gesture || event.button !== 0) return;
    event.stopPropagation();
    capture(event, "resize", { node: node.id, origin: size, position: size });
  }

  function finishConnection(id: string, port: string, activePending = pending) {
    if (!activePending) return;
    const connection = { ...activePending, target: id, targetPort: port };
    try {
      const next = connectGraphNodes(current as any, connection, definitions) as GraphData;
      if (next !== current) replaceLevel(() => next);
      setPending(null);
      setMessage("Connection added.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to connect.");
    }
  }

  function startPort(
    event: ReactPointerEvent<HTMLButtonElement>,
    id: string,
    side: "input" | "output",
    port: string
  ) {
    event.stopPropagation();
    if (gesture || event.button !== 0) return;
    if (side === "input") {
      if (pending) finishConnection(id, port);
      return;
    }
    event.currentTarget.focus({ preventScroll: true });
    const nextPending = { source: id, sourcePort: port };
    setPending(nextPending);
    setMessage("Choose an input to connect.");
    capture(event, "connect", { ...nextPending, position: toGraph(event.clientX, event.clientY) });
  }

  function keyPort(
    event: ReactMouseEvent<HTMLButtonElement>,
    id: string,
    side: "input" | "output",
    port: string
  ) {
    if (event.detail !== 0 || gesture) return;
    if (side === "input") {
      if (pending) finishConnection(id, port);
    } else {
      setPending({ source: id, sourcePort: port });
      setMessage("Choose an input to connect.");
    }
  }

  function movePointer(event: ReactPointerEvent<HTMLDivElement>) {
    if (gesture?.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    const { origin, kind } = gesture;
    if (kind === "palette") {
      setGesture((prev) =>
        prev
          ? {
              ...prev,
              dragging: prev.dragging || Math.hypot(dx, dy) > 5,
              position: { x: event.clientX, y: event.clientY },
            }
          : null
      );
    } else if (kind === "pan") {
      setView((prev) => ({ ...prev, x: origin.x + dx, y: origin.y + dy }));
    } else if (kind === "move") {
      setGesture((prev) =>
        prev
          ? {
              ...prev,
              position: { x: Math.round(origin.x + dx / view.zoom), y: Math.round(origin.y + dy / view.zoom) },
            }
          : null
      );
    } else if (kind === "resize") {
      setGesture((prev) =>
        prev
          ? {
              ...prev,
              position: constrainFlowSize(origin.width + dx / view.zoom, origin.height + dy / view.zoom),
            }
          : null
      );
    } else {
      setGesture((prev) => (prev ? { ...prev, position: toGraph(event.clientX, event.clientY) } : null));
    }
  }

  function endPointer(event: ReactPointerEvent<HTMLDivElement>) {
    if (gesture?.id !== event.pointerId) return;
    const completed = gesture;
    setGesture(null);
    if (completed.kind === "palette" && completed.type) {
      const target = rootRef.current?.ownerDocument.elementFromPoint(event.clientX, event.clientY);
      if (completed.dragging && target && surfaceRef.current?.contains(target)) {
        addNode(completed.type, toGraph(event.clientX, event.clientY));
      } else if (!completed.dragging && target && completed.element.contains(target)) {
        addNode(completed.type);
      }
    } else if (
      completed.kind === "move" &&
      completed.node &&
      (completed.position.x !== completed.origin.x || completed.position.y !== completed.origin.y)
    ) {
      updateNode(completed.node, completed.position);
    } else if (
      completed.kind === "resize" &&
      completed.node &&
      (completed.position.width !== completed.origin.width || completed.position.height !== completed.origin.height)
    ) {
      updateNode(completed.node, completed.position);
    } else if (completed.kind === "connect") {
      const target = surfaceRef.current?.ownerDocument
        .elementFromPoint(event.clientX, event.clientY)
        ?.closest("[data-port-side='input']") as HTMLElement | null;
      if (target && target.closest(".s-graph-canvas") === surfaceRef.current && target.dataset.node && target.dataset.port) {
        finishConnection(target.dataset.node, target.dataset.port, {
          source: completed.source!,
          sourcePort: completed.sourcePort!,
        });
      }
    }
  }

  function cancelPointer(event: ReactPointerEvent<HTMLDivElement>) {
    if (gesture?.id !== event.pointerId) return;
    if (gesture.kind === "connect") setPending(null);
    setGesture(null);
    setMessage("");
  }

  function nudge(event: ReactKeyboardEvent<HTMLButtonElement>, node: GraphNodeData) {
    const dir = ARROWS[event.key];
    if (!dir) return;
    event.preventDefault();
    const step = event.shiftKey ? 30 : 10;
    selectNode(node.id);
    updateNode(node.id, { x: node.x + dir[0] * step, y: node.y + dir[1] * step });
  }

  function resizeByKey(
    event: ReactKeyboardEvent<HTMLButtonElement>,
    node: GraphNodeData,
    size: { width: number; height: number }
  ) {
    const dir = ARROWS[event.key];
    if (!dir) return;
    event.preventDefault();
    const step = event.shiftKey ? 24 : 8;
    updateNode(node.id, constrainFlowSize(size.width + dir[0] * step, size.height + dir[1] * step));
  }

  function editSize(input: HTMLInputElement, axis: "width" | "height") {
    if (!selectedNode || !selectedSize) return;
    const value = input.valueAsNumber;
    if (!Number.isFinite(value)) {
      input.value = String(selectedSize[axis]);
      return;
    }
    const size = { ...selectedSize, [axis]: value };
    const next = constrainFlowSize(size.width, size.height);
    input.value = String(next[axis]);
    if (next[axis] !== selectedSize[axis]) updateNode(selectedNode.id, next);
  }

  function handleKeyboard(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      resetInteraction();
      return;
    }
    const target = event.target as HTMLElement;
    if (target.closest("input, textarea, select, [contenteditable]")) return;
    if (target === surfaceRef.current) {
      const dir = ARROWS[event.key];
      if (dir) {
        event.preventDefault();
        setView((prev) => ({ ...prev, x: prev.x - dir[0] * 45, y: prev.y - dir[1] * 45 }));
        return;
      }
      if (["+", "=", "-", "Home"].includes(event.key)) {
        event.preventDefault();
        if (event.key === "Home") fitView();
        else zoomAt(event.key === "-" ? 1 / 1.2 : 1.2);
        return;
      }
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") {
      event.preventDefault();
      stepHistory(event.shiftKey);
    } else if (event.key === "Delete" || event.key === "Backspace") {
      if (target.closest(".s-graph-palette, .s-graph-toolbar, .s-graph-inspector, a, [role='menuitem']")) return;
      event.preventDefault();
      removeSelected();
    }
  }

  return (
    <div
      ref={rootRef}
      className={cn("s-graph-editor", `s-graph-editor-${st}`, `theme-${th}`, className)}
      data-mode={mode}
      role="region"
      aria-label="Graph editor"
      onKeyDown={handleKeyboard}
      onPointerMove={movePointer}
      onPointerUp={endPointer}
      onPointerCancel={cancelPointer}
      onLostPointerCapture={cancelPointer}
    >
      <aside className="s-graph-palette" aria-label="Node palette">
        <h2>{diagram ? "Shapes" : "Nodes"}</h2>
        <input
          type="search"
          placeholder="Search nodes…"
          aria-label="Search nodes"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="s-graph-palette-list">
          {categoryGroups.length > 0 ? (
            categoryGroups.map(([category, entries]) => (
              <div key={category} className="s-graph-palette-group">
                <h3>{category}</h3>
                {entries.map(([type, definition]) => (
                  <button
                    key={type}
                    type="button"
                    className="s-graph-palette-node"
                    aria-label={`Add ${definition.title}`}
                    data-tone={definition.tone ?? "graph"}
                    onPointerDown={(event) => startPaletteDrag(event, type)}
                    onClick={(event) => {
                      if (event.detail === 0) addNode(type);
                    }}
                  >
                    <span data-shape={diagram ? flowShape(type) : undefined} aria-hidden="true" />
                    {definition.title}
                    <b aria-hidden="true">+</b>
                  </button>
                ))}
              </div>
            ))
          ) : (
            <p className="s-graph-hint">No matching nodes.</p>
          )}
        </div>
        <p className="s-graph-palette-help">
          {diagram ? "Drag a shape onto the canvas or click to add it." : "Drag a node onto the canvas or click to add it."}
        </p>
      </aside>

      {gesture?.kind === "palette" && gesture.dragging && gesture.position && gesture.type ? (
        <div
          className="s-graph-drag-preview"
          aria-hidden="true"
          style={{ left: `${gesture.position.x + 12}px`, top: `${gesture.position.y + 12}px` }}
        >
          {getDefinition(gesture.type, definitions)?.title}
        </div>
      ) : null}

      <div className="s-graph-workspace">
        <div className="s-graph-toolbar">
          <nav aria-label="Graph path">
            {levels.map((level, index) => (
              <span key={index} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                {index > 0 ? <span aria-hidden="true">/</span> : null}
                {index < levels.length - 1 ? (
                  <button type="button" onClick={() => navigate(index)}>
                    {level.title}
                  </button>
                ) : (
                  <strong aria-current="location">{level.title}</strong>
                )}
              </span>
            ))}
          </nav>
          <div className="s-graph-toolbar-actions">
            {diagram ? (
              <div className="s-flow-direction" role="group" aria-label="Flowchart direction">
                <button
                  type="button"
                  aria-pressed={direction === "horizontal"}
                  onClick={() => setDirectionValue("horizontal")}
                >
                  Horizontal
                </button>
                <button
                  type="button"
                  aria-pressed={direction === "vertical"}
                  onClick={() => setDirectionValue("vertical")}
                >
                  Vertical
                </button>
              </div>
            ) : null}
            <div className="s-graph-history" aria-label="Edit history">
              <button
                type="button"
                title="Undo (Ctrl or Cmd + Z)"
                aria-label="Undo"
                disabled={!past.length}
                onClick={() => stepHistory(false)}
              >
                ↶
              </button>
              <button
                type="button"
                title="Redo (Ctrl or Cmd + Shift + Z)"
                aria-label="Redo"
                disabled={!future.length}
                onClick={() => stepHistory(true)}
              >
                ↷
              </button>
            </div>
          </div>
        </div>

        <div className="s-graph-stage">
          <div
            ref={surfaceRef}
            className={cn("s-graph-canvas", gesture?.kind === "pan" && "panning")}
            role="region"
            aria-label="Graph canvas"
            tabIndex={0}
            style={{
              backgroundPosition: `${view.x}px ${view.y}px`,
              backgroundSize: `${22 * view.zoom}px ${22 * view.zoom}px`,
            }}
            onPointerDown={startPan}
          >
            <div
              className="s-graph-plane"
              style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.zoom})` }}
            >
              <svg className="s-graph-wires" aria-label="Connections">
                {wires.map((wire) => (
                  <g
                    key={wire.edge.id}
                    data-type={wire.type}
                    className={cn(selectedEdge?.id === wire.edge.id && "selected")}
                  >
                    <path className="s-graph-edge" d={wire.path} />
                    <path className="s-graph-arrow" d={wire.arrow} />
                    {wire.label ? (
                      <text className="s-flow-edge-label" x={wire.label.x} y={wire.label.y}>
                        {wire.label.text}
                      </text>
                    ) : null}
                    <path
                      className="s-graph-edge-hit"
                      d={wire.path}
                      role="button"
                      tabIndex={0}
                      aria-label={`Select connection from ${byId.get(wire.edge.source)?.node.title ?? ""} to ${
                        byId.get(wire.edge.target)?.node.title ?? ""
                      }`}
                      onClick={() => {
                        setSelection({ kind: "edge", id: wire.edge.id });
                        setPending(null);
                        setMessage("");
                      }}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          setSelection({ kind: "edge", id: wire.edge.id });
                        }
                      }}
                    />
                  </g>
                ))}
                {draft ? <path className="s-graph-draft" d={draft} /> : null}
              </svg>

              {drawnNodes.map(({ node, ports }) =>
                diagram ? (
                  <FlowNode
                    key={node.id}
                    node={node}
                    ports={ports}
                    direction={direction}
                    definition={getDefinition(node.type, definitions)}
                    selected={selectedNode?.id === node.id}
                    pending={pending}
                    onMove={startMove}
                    onSelect={selectNode}
                    onOpen={openGraph}
                    onPort={startPort}
                    onPortKey={keyPort}
                    onNudge={nudge}
                    onResize={startResize}
                    onResizeKey={resizeByKey}
                  />
                ) : (
                  <GraphNode
                    key={node.id}
                    node={node}
                    ports={ports}
                    definition={getDefinition(node.type, definitions)}
                    selected={selectedNode?.id === node.id}
                    pending={pending}
                    onMove={startMove}
                    onSelect={selectNode}
                    onOpen={openGraph}
                    onPort={startPort}
                    onPortKey={keyPort}
                    onNudge={nudge}
                  />
                )
              )}
            </div>
            {!current.nodes.length ? <p className="s-graph-empty">Add a node to start building.</p> : null}
          </div>

          <div className="s-graph-zoom" aria-label="Canvas zoom">
            <button type="button" aria-label="Zoom out" title="Zoom out" onClick={() => zoomAt(1 / 1.2)}>
              −
            </button>
            <span>{Math.round(view.zoom * 100)}%</span>
            <button type="button" aria-label="Zoom in" title="Zoom in" onClick={() => zoomAt(1.2)}>
              +
            </button>
            <button type="button" aria-label="Fit graph to canvas" onClick={fitView}>
              Fit
            </button>
          </div>

          {drawnNodes.length ? (
            <div className="s-graph-minimap" aria-hidden="true">
              {drawnNodes.map(({ node, ports }) => {
                const size = nodeSize(node, ports, diagram);
                return (
                  <span
                    key={node.id}
                    className={cn(selectedNode?.id === node.id && "active")}
                    style={{
                      left: `${mapView.x + node.x * mapScale}px`,
                      top: `${mapView.y + node.y * mapScale}px`,
                      width: `${size.width * mapScale}px`,
                      height: `${size.height * mapScale}px`,
                    }}
                  />
                );
              })}
              <div
                style={{
                  left: `${mapView.x - (view.x / view.zoom) * mapScale}px`,
                  top: `${mapView.y - (view.y / view.zoom) * mapScale}px`,
                  width: `${(width / view.zoom) * mapScale}px`,
                  height: `${(height / view.zoom) * mapScale}px`,
                }}
              />
            </div>
          ) : null}
        </div>

        <div className="s-graph-status">
          <span>
            {current.nodes.length} {current.nodes.length === 1 ? "node" : "nodes"} · {current.edges.length}{" "}
            {current.edges.length === 1 ? "connection" : "connections"}
          </span>
          <span role="status">{message || "Drag canvas to pan · Scroll to zoom"}</span>
        </div>
      </div>

      <aside className="s-graph-inspector" aria-label="Inspector">
        <h2>Inspector</h2>
        {selectedNode ? (
          <div key={selectedNode.id}>
            <p className="s-graph-selected-type">{selectedDefinition?.title ?? selectedNode.type}</p>
            <label>
              Node title
              <input
                defaultValue={selectedNode.title}
                onBlur={(event) => {
                  const nextTitle = event.currentTarget.value.trim();
                  if (nextTitle && nextTitle !== selectedNode.title) updateNode(selectedNode.id, { title: nextTitle });
                  else event.currentTarget.value = selectedNode.title;
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") event.currentTarget.blur();
                }}
              />
            </label>
            {selectedSize ? (
              <div className="s-flow-size" role="group" aria-label="Shape size">
                <label>
                  Width
                  <input
                    type="number"
                    defaultValue={selectedSize.width}
                    min={flowSizeLimit.minWidth}
                    max={flowSizeLimit.maxWidth}
                    onBlur={(event) => editSize(event.currentTarget, "width")}
                  />
                </label>
                <label>
                  Height
                  <input
                    type="number"
                    defaultValue={selectedSize.height}
                    min={flowSizeLimit.minHeight}
                    max={flowSizeLimit.maxHeight}
                    onBlur={(event) => editSize(event.currentTarget, "height")}
                  />
                </label>
              </div>
            ) : null}
            {selectedNode.type === "graph-input" || selectedNode.type === "graph-output" ? (
              <label>
                Port type
                <select
                  value={String(selectedNode.data?.portType ?? "any")}
                  onChange={(event) =>
                    updateNode(selectedNode.id, {
                      data: { ...selectedNode.data, portType: event.currentTarget.value },
                    })
                  }
                >
                  {portTypeOptions.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
            {(selectedDefinition?.fields ?? []).map((field: any) => (
              <label key={field.key}>
                {field.label}
                {field.type === "boolean" ? (
                  <input
                    type="checkbox"
                    checked={Boolean(selectedNode.data?.[field.key] ?? selectedDefinition?.data?.[field.key])}
                    onChange={(event) =>
                      updateNode(selectedNode.id, {
                        data: { ...selectedNode.data, [field.key]: event.currentTarget.checked },
                      })
                    }
                  />
                ) : (
                  <input
                    type={field.type}
                    step={field.type === "number" ? "any" : undefined}
                    defaultValue={String(selectedNode.data?.[field.key] ?? selectedDefinition?.data?.[field.key] ?? "")}
                    onBlur={(event) => {
                      const input = event.currentTarget;
                      const value = field.type === "number" ? input.valueAsNumber : input.value;
                      if (field.type === "number" && !Number.isFinite(value)) {
                        input.value = String(
                          selectedNode.data?.[field.key] ?? selectedDefinition?.data?.[field.key] ?? ""
                        );
                        return;
                      }
                      updateNode(selectedNode.id, { data: { ...selectedNode.data, [field.key]: value } });
                    }}
                  />
                )}
              </label>
            ))}
            {selectedNode.graph ? (
              <>
                <button type="button" className="s-graph-inspector-open" onClick={() => openGraph(selectedNode)}>
                  Open subgraph ↗
                </button>
                <p className="s-graph-hint">Add graph input and output nodes inside to expose ports here.</p>
              </>
            ) : null}
            <button type="button" className="s-graph-remove" onClick={removeSelected}>
              Delete node
            </button>
          </div>
        ) : selectedEdge ? (
          <>
            <p className="s-graph-hint">
              {byId.get(selectedEdge.source)?.node.title} → {byId.get(selectedEdge.target)?.node.title}
            </p>
            <label>
              Connection style
              <select
                value={selectedEdge.style ?? ""}
                onChange={(event) => {
                  const edgeStyleVal = event.currentTarget.value as GraphEdge["style"] | "";
                  replaceLevel((level) => ({
                    ...level,
                    edges: level.edges.map((edge) =>
                      edge.id === selectedEdge.id ? { ...edge, style: edgeStyleVal || undefined } : edge
                    ),
                  }));
                }}
              >
                <option value="">Editor default</option>
                {Object.entries(edgeStyles).map(([value, label]) => (
                  <option key={value} value={value}>
                    {String(label)}
                  </option>
                ))}
              </select>
            </label>
            <button type="button" className="s-graph-remove" onClick={removeSelected}>
              Delete connection
            </button>
          </>
        ) : (
          <>
            <label>
              {levels.length > 1 ? "Subgraph title" : "Graph title"}
              <input
                key={levels[levels.length - 1].title}
                defaultValue={levels[levels.length - 1].title}
                onBlur={(event) => {
                  const nextTitle = event.currentTarget.value.trim();
                  if (!nextTitle) {
                    event.currentTarget.value = levels[levels.length - 1].title;
                    return;
                  }
                  if (nextTitle === levels[levels.length - 1].title) return;
                  if (levels.length === 1) replaceLevel((level) => ({ ...level, title: nextTitle }));
                  else updateNode(activePath[activePath.length - 1], { title: nextTitle }, activePath.slice(0, -1));
                }}
              />
            </label>
            <p className="s-graph-hint">
              Select a node to edit its properties. Drag from an output to an input to connect them.
            </p>
          </>
        )}
        {inspectorFooter}
      </aside>
    </div>
  );
});

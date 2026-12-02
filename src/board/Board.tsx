import { useCallback, useEffect, useMemo, useRef, useState, type DragEvent, type ReactNode } from 'react';
import {
  Background,
  Controls,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Connection,
  type Edge,
  type EdgeChangeset,
  type NodeChangeset,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { defaultConfig } from '../engine/defaults';
import { canConnect } from '../engine/graph';
import type { NodeConfig, NodeKind, SimGraph } from '../engine/types';
import { useT } from '../i18n/LanguageContext';
import { ui } from '../i18n/ui';
import { fallbackPosition, toFlowEdge, toSimNode, type SimFlowNode, type XY } from './convert';
import { FlowEdge } from './FlowEdge';
import { Inspector, type EditRules } from './Inspector';
import { DRAG_MIME, Palette } from './Palette';
import { useSimContext } from './SimContext';
import { SimNodeView } from './SimNodeView';
import { nextSelectedEdge } from './selection';
import { useTheme } from '../theme/ThemeContext';
import { Icon } from '../ui/Icon';

const nodeTypes = { sim: SimNodeView };
const edgeTypes = { flow: FlowEdge };
const DELETE_KEYS = ['Backspace', 'Delete'];

export interface BoardProps {
  graph: SimGraph;
  onGraphChange(g: SimGraph): void;
  initialPositions: Record<string, XY>;
  lockedNodeIds: string[];
  paletteKinds: NodeKind[];
  /** Remaining count per kind; undefined = unlimited. */
  remaining?: Partial<Record<NodeKind, number>>;
  rules: EditRules;
  showCost: boolean;
  /** Extra content under the inspector (e.g. live numbers). */
  sidebar?: ReactNode;
}

export function Board(props: BoardProps) {
  return (
    <ReactFlowProvider>
      <BoardInner {...props} />
    </ReactFlowProvider>
  );
}

function BoardInner({ graph, onGraphChange, initialPositions, lockedNodeIds, paletteKinds, remaining, rules, showCost, sidebar }: BoardProps) {
  const t = useT();
  const { theme } = useTheme();
  const { openZoom } = useSimContext();
  const { screenToFlowPosition } = useReactFlow();
  const wrapper = useRef<HTMLDivElement>(null);
  const pending = useRef<Record<string, XY>>({});
  const locked = useMemo(() => new Set(lockedNodeIds), [lockedNodeIds]);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [selectedEdge, setSelectedEdge] = useState<string | null>(null);

  const build = useCallback(
    (prev: SimFlowNode[]) =>
      graph.nodes.map((n, i) => {
        const old = prev.find((p) => p.id === n.id);
        const pos = old?.position ?? pending.current[n.id] ?? initialPositions[n.id] ?? fallbackPosition(n.config.kind, i);
        const fresh = toSimNode(n, pos, locked.has(n.id));
        return old ? { ...old, data: fresh.data, draggable: fresh.draggable, deletable: fresh.deletable } : fresh;
      }),
    [graph, initialPositions, locked],
  );

  const [rfNodes, setRfNodes] = useState<SimFlowNode[]>(() => build([]));
  useEffect(() => setRfNodes((prev) => build(prev)), [build]);

  const rfEdges: Edge[] = useMemo(
    () => graph.edges.map((e) => ({ ...toFlowEdge(e, locked), selected: e.id === selectedEdge })),
    [graph.edges, locked, selectedEdge],
  );

  const kindOf = useCallback((id: string | null) => graph.nodes.find((n) => n.id === id)?.config.kind, [graph.nodes]);

  const removeNodes = useCallback(
    (ids: string[]) => {
      const gone = new Set(ids.filter((id) => !locked.has(id)));
      if (gone.size === 0) return;
      onGraphChange({
        nodes: graph.nodes.filter((n) => !gone.has(n.id)),
        edges: graph.edges.filter((e) => !gone.has(e.from) && !gone.has(e.to)),
      });
      if (selectedNode && gone.has(selectedNode)) setSelectedNode(null);
    },
    [graph, locked, onGraphChange, selectedNode],
  );

  const onNodesChange = useCallback(
    (changes: NodeChangeset<SimFlowNode>) => {
      const removed = changes.getByType('remove').map((c) => c.id);
      for (const id of removed) changes.removeForElement(id);
      if (!changes.isEmpty()) setRfNodes((nds) => changes.applyTo(nds));
      if (removed.length) removeNodes(removed);
    },
    [removeNodes],
  );

  const onEdgesChange = useCallback(
    (changes: EdgeChangeset<Edge>) => {
      const removed = new Set(changes.getByType('remove').map((c) => c.id));
      const selects = changes.getByType('select');
      if (selects.length) setSelectedEdge((cur) => nextSelectedEdge(cur, selects));
      if (removed.size) onGraphChange({ ...graph, edges: graph.edges.filter((e) => !removed.has(e.id)) });
    },
    [graph, onGraphChange],
  );

  const isValidConnection = useCallback(
    (c: Connection | Edge) => {
      const from = kindOf(c.source);
      const to = kindOf(c.target);
      if (!from || !to || c.source === c.target) return false;
      if (graph.edges.some((e) => e.from === c.source && e.to === c.target)) return false;
      return canConnect(from, to);
    },
    [graph.edges, kindOf],
  );

  const onConnect = useCallback(
    (c: Connection) => {
      if (!isValidConnection(c)) return;
      onGraphChange({ ...graph, edges: [...graph.edges, { id: `${c.source}-${c.target}`, from: c.source, to: c.target }] });
    },
    [graph, isValidConnection, onGraphChange],
  );

  const addNode = useCallback(
    (kind: NodeKind, position?: XY) => {
      const left = remaining?.[kind];
      if (left !== undefined && left <= 0) return;
      let n = graph.nodes.length + 1;
      while (graph.nodes.some((x) => x.id === `${kind}-${n}`)) n++;
      const id = `${kind}-${n}`;
      let pos = position;
      if (!pos) {
        const rect = wrapper.current?.getBoundingClientRect();
        const center = rect ? screenToFlowPosition({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }) : { x: 0, y: 0 };
        pos = { x: center.x - 90 + (n % 4) * 24, y: center.y - 40 + (n % 4) * 24 };
      }
      pending.current[id] = pos;
      onGraphChange({ ...graph, nodes: [...graph.nodes, { id, config: defaultConfig(kind) }] });
      setSelectedNode(id);
    },
    [graph, onGraphChange, remaining, screenToFlowPosition],
  );

  const onDrop = useCallback(
    (e: DragEvent) => {
      e.preventDefault();
      const kind = e.dataTransfer.getData(DRAG_MIME) as NodeKind;
      if (!kind) return;
      const p = screenToFlowPosition({ x: e.clientX, y: e.clientY });
      addNode(kind, { x: p.x - 90, y: p.y - 40 });
    },
    [addNode, screenToFlowPosition],
  );

  const selected = graph.nodes.find((n) => n.id === selectedNode) ?? null;

  const changeConfig = (config: NodeConfig) => {
    if (!selected) return;
    onGraphChange({ ...graph, nodes: graph.nodes.map((n) => (n.id === selected.id ? { ...n, config } : n)) });
  };

  return (
    <section className="card board" aria-label={t(ui.map_title)}>
      <div className="card-head board-head">
        <span className="card-label">
          <Icon name="network" size={14} />
          {t(ui.map_title)}
        </span>
        <span className="faint small">{t(ui.legend_dots)}</span>
        <span className="spacer" />
        <Palette kinds={paletteKinds} remaining={remaining} showCost={showCost} onAdd={(k) => addNode(k)} />
      </div>
      <div className="board-body">
        <div
          className="board-canvas"
          ref={wrapper}
          onDragOver={(e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
          }}
          onDrop={onDrop}
        >
          <ReactFlow
            nodes={rfNodes}
            edges={rfEdges}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            isValidConnection={isValidConnection}
            onNodeClick={(_, n) => setSelectedNode(n.id)}
            onNodeDoubleClick={(_, n) => kindOf(n.id) === 'server' && openZoom(n.id)}
            onPaneClick={() => {
              setSelectedNode(null);
              setSelectedEdge(null);
            }}
            deleteKeyCode={DELETE_KEYS}
            forceColorMode={theme}
            fitView
            fitViewOptions={{ padding: 0.2 }}
            minZoom={0.3}
            maxZoom={1.5}
            proOptions={{ hideAttribution: true }}
          >
            <Background gap={24} size={1.2} color="var(--map-grid)" />
            <Controls showInteractive={false} />
          </ReactFlow>
        </div>
        <div className="board-side">
          <Inspector
            nodeId={selected?.id ?? null}
            config={selected?.config ?? null}
            locked={selected ? locked.has(selected.id) : false}
            rules={rules}
            onChange={changeConfig}
            onDelete={() => selected && removeNodes([selected.id])}
          />
          {sidebar}
        </div>
      </div>
      <span className="sr-only">{t(ui.palette_hint)}</span>
    </section>
  );
}

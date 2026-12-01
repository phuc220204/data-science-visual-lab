'use client';

import { useState } from 'react';
import { Background, Controls, Handle, Position, ReactFlow, type Connection, type Node, type NodeProps, type XYPosition } from '@xyflow/react';
import '@xyflow/react/style.css';
import { checkGraph, edgeKey, inputPorts, inspectPipeline, outputPorts, PipelineArtifactSchema,
  type PipelineArtifact, type PipelineCase, type PipelineEdge, type PipelineNode } from '@/domain/pipeline-lab';
import ui from '@/data/game-ui.vi.json';

type FlowNode = Node<{ item: PipelineNode; flagged: boolean }, 'step'>;
const portLabel = (port: string) => ui.pipeline.ports[port as keyof typeof ui.pipeline.ports] ?? port;

function StepNode({ data }: NodeProps<FlowNode>) {
  const inputs = Object.keys(inputPorts(data.item));
  const outputs = Object.keys(outputPorts(data.item));
  return <div className={`pipeline-node${data.flagged ? ' pipeline-node-error' : ''}`}>
    {inputs.map((port, i) => <Handle type="target" key={port} id={port} position={Position.Left}
      title={portLabel(port)} style={{ top: `${(i + 1) / (inputs.length + 1) * 100}%` }} />)}
    <strong>{data.item.label}</strong>
    <p>{outputs.map(portLabel).join(' · ')}</p>
    {outputs.map((port, i) => <Handle type="source" key={port} id={port} position={Position.Right}
      title={portLabel(port)} style={{ top: `${(i + 1) / (outputs.length + 1) * 100}%` }} />)}
  </div>;
}
const nodeTypes = { step: StepNode };

export default function PipelineLab({ lab, artifact, onChange }: {
  lab: PipelineCase; artifact?: PipelineArtifact; onChange?: (artifact: PipelineArtifact) => void;
}) {
  const [local, setLocal] = useState(lab.initial);
  const [past, setPast] = useState<PipelineArtifact[]>([]);
  const [positions, setPositions] = useState<Record<string, XYPosition>>({});
  const [selectedNode, setSelectedNode] = useState('');
  const [source, setSource] = useState('');
  const [target, setTarget] = useState('');
  const [notice, setNotice] = useState('');
  const graph = artifact ?? (onChange ? lab.initial : local);
  const findings = inspectPipeline(lab, graph);
  const nodes = lab.nodes.filter(node => graph.nodes.includes(node.id));
  const names = new Map(lab.nodes.map(node => [node.id, node.label]));
  const available = lab.nodes.filter(node => !graph.nodes.includes(node.id));
  const optionsFrom = nodes.flatMap(node => Object.entries(outputPorts(node)).map(([port, type]) => ({
    id: `${node.id}:${port}`, label: `${node.label} · ${portLabel(port)}`, type,
  })));
  const selected = optionsFrom.find(option => option.id === source);
  const optionsTo = nodes.flatMap(node => Object.entries(inputPorts(node)).flatMap(([port, type]) =>
    type === selected?.type && !source.startsWith(node.id + ':') ? [{ id: `${node.id}:${port}`, label: `${node.label} · ${portLabel(port)}` }] : []));

  function write(next: PipelineArtifact) {
    if (onChange) onChange(next);
    else setLocal(next);
  }
  function edit(next: PipelineArtifact) {
    if (!PipelineArtifactSchema.safeParse(next).success) { setNotice(ui.pipeline.invalidConnection); return; }
    setPast(previous => [...previous.slice(-15), graph]);
    write(next);
    setNotice('');
  }
  function connect(edge: PipelineEdge) {
    if (graph.edges.some(item => edgeKey(item) === edgeKey(edge))) return;
    const next = { ...graph, edges: [...graph.edges.filter(item => item.to !== edge.to || item.toPort !== edge.toPort), edge] };
    const invalid = checkGraph(lab, next).issues.find(issue => issue.code === 'port' || issue.code === 'cycle');
    if (invalid) { setNotice(invalid.message); return; }
    edit(next);
  }
  function connectFlow(connection: Connection) {
    if (connection.sourceHandle && connection.targetHandle) connect({
      from: connection.source, fromPort: connection.sourceHandle, to: connection.target, toPort: connection.targetHandle,
    });
  }
  function connectForm() {
    if (!optionsTo.some(option => option.id === target) || !selected) return;
    const [from, fromPort] = source.split(':');
    const [to, toPort] = target.split(':');
    connect({ from, fromPort, to, toPort });
  }

  const flowNodes: FlowNode[] = nodes.map((item, index) => ({
    id: item.id, type: 'step', data: { item, flagged: findings.some(issue => issue.node === item.id) },
    position: positions[item.id] ?? { x: (index % 3) * 204, y: Math.floor(index / 3) * 92 },
  }));
  const flowEdges = graph.edges.map(item => ({
    id: edgeKey(item), source: item.from, sourceHandle: item.fromPort, target: item.to, targetHandle: item.toPort,
  }));

  return <section className="workbench" aria-label={lab.title}>
    <h3>{lab.title}</h3><p>{lab.description}</p>
    <div className="pipeline-canvas">
      <ReactFlow nodes={flowNodes} edges={flowEdges} nodeTypes={nodeTypes}
        onConnect={connectFlow} onNodeDrag={(_, node) => setPositions(previous => ({ ...previous, [node.id]: node.position }))}
        deleteKeyCode={null} fitView nodesConnectable minZoom={0.25}>
        <Background gap={18} /><Controls showInteractive={false} />
      </ReactFlow>
    </div>
    <details open className="pipeline-controls">
      <summary>{ui.pipeline.form}</summary>
      <div className="lesson-controls">
        <label className="lesson-field"><span>{ui.pipeline.from}</span>
          <select value={source} onChange={event => { setSource(event.target.value); setTarget(''); }}>
            <option value="">{ui.pipeline.pick}</option>
            {optionsFrom.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}
          </select></label>
        <label className="lesson-field"><span>{ui.pipeline.to}</span>
          <select value={target} onChange={event => setTarget(event.target.value)}>
            <option value="">{ui.pipeline.pick}</option>
            {optionsTo.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}
          </select></label>
      </div>
      <button type="button" className="button tint" onClick={connectForm}
        disabled={!selected || !optionsTo.some(option => option.id === target)}>{ui.pipeline.connect}</button>
      <div className="lesson-controls">
        <label className="lesson-field"><span>{ui.pipeline.node}</span>
          <select value={selectedNode} onChange={event => setSelectedNode(event.target.value)}>
            <option value="">{ui.pipeline.pick}</option>
            {available.map(node => <option key={node.id} value={node.id}>{node.label}</option>)}
          </select></label>
        <button type="button" className="button" disabled={!available.some(node => node.id === selectedNode)} onClick={() => {
          edit({ ...graph, nodes: [...graph.nodes, selectedNode] }); setSelectedNode('');
        }}>{ui.pipeline.add}</button>
      </div>
      <details><summary>{ui.pipeline.nodes} ({nodes.length})</summary><ul>
        {nodes.map(node => <li key={node.id}>{node.label} <button type="button" className="button small"
          aria-label={`${ui.pipeline.remove} ${node.label}`}
          onClick={() => edit({ ...graph, nodes: graph.nodes.filter(id => id !== node.id),
            edges: graph.edges.filter(edge => edge.from !== node.id && edge.to !== node.id) })}>{ui.pipeline.remove}</button></li>)}
      </ul></details>
      <details><summary>{ui.pipeline.edges} ({graph.edges.length})</summary><ul>
        {graph.edges.map(edge => <li key={edgeKey(edge)}>
          {names.get(edge.from)} · {portLabel(edge.fromPort)} → {names.get(edge.to)} · {portLabel(edge.toPort)}
          <button type="button" className="button small" aria-label={`${ui.pipeline.disconnect} ${edgeKey(edge)}`}
            onClick={() => edit({ ...graph, edges: graph.edges.filter(item => edgeKey(item) !== edgeKey(edge)) })}>{ui.pipeline.disconnect}</button>
        </li>)}
      </ul></details>
      <div className="lesson-actions">
        <button type="button" className="button" disabled={!past.length} onClick={() => {
          const previous = past.at(-1);
          if (previous) { write(previous); setPast(past.slice(0, -1)); setNotice(''); }
        }}>{ui.undo}</button>
        <button type="button" className="button ghost" onClick={() => { edit(lab.initial); setPositions({}); }}>{ui.reset}</button>
      </div>
    </details>
    {notice && <p className="callout rose" role="alert">{notice}</p>}
    <div className={`callout ${findings.length ? 'rose' : 'green'}`} role="status">
      <strong>{findings.length ? ui.pipeline.issues : ui.pipeline.clear}</strong>
      {!!findings.length && <ul>{findings.slice(0, 8).map((issue, index) => <li key={index}>
        {names.get(issue.node) && <strong>{names.get(issue.node)} · </strong>}{issue.message}
      </li>)}</ul>}
    </div>
    {lab.benchmark && <section className="workbench-code">
      <h3>{ui.pipeline.benchmark}</h3>
      <p>{ui.pipeline.risky} {Math.round(lab.benchmark.risky * 100)}% · {ui.pipeline.held} {Math.round(lab.benchmark.held * 100)}%</p>
      <p>{lab.benchmark.explanation}</p>
    </section>}
    <table className="lesson-data">
      <caption>{ui.pipeline.featureAudit}</caption>
      <thead><tr><th scope="col">{ui.pipeline.feature}</th><th scope="col">{ui.pipeline.ready}</th><th scope="col">{ui.pipeline.available}</th></tr></thead>
      <tbody>{lab.features.map(feature => <tr key={feature.id}><th scope="row">{feature.label}</th><td>{feature.readyAt}</td>
        <td>{feature.role === 'feature' && feature.readyAt <= lab.predictionAt ? ui.pipeline.yes : ui.pipeline.no}</td></tr>)}</tbody>
    </table>
    <p className="lesson-muted">{ui.pipeline.predictionAt} {lab.predictionAt}</p>
  </section>;
}

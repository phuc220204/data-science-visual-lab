'use client';

import { Component, useState, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import ui from '@/data/game-ui.vi.json';
import type { Artifact, LabCase } from '@/domain/lab-exercise';
import { progressController } from '@/lib/browser-progress';
import { SequenceLab } from './sequence-lab';

const DecisionLab = dynamic(() => import('./decision-lab'), { ssr: false, loading: () => <p role="status">{ui.load}</p> });
const CodeLab = dynamic(() => import('./code-lab'), { ssr: false, loading: () => <p role="status">{ui.load}</p> });
const ThresholdLab = dynamic(() => import('./threshold-lab'), { ssr: false, loading: () => <p role="status">{ui.load}</p> });
const PipelineLab = dynamic(() => import('./pipeline-lab'), { ssr: false, loading: () => <p role="status">{ui.load}</p> });

class LabErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;

    return <div className="callout rose">
      <p role="alert">{ui.loadError}</p>
      <button type="button" className="button" onClick={() => {
        void progressController.flush().then(() => window.location.reload());
      }}>{ui.reload}</button>
    </div>;
  }
}

export function GameLab(props: GameLabProps) {
  return <LabErrorBoundary key={props.lab.id}><LabWorkbench {...props} /></LabErrorBoundary>;
}

type GameLabProps = {
  lab: LabCase; artifact?: Artifact; onChange?: (artifact: Artifact) => void;
};

function LabWorkbench({ lab, artifact, onChange }: GameLabProps) {
  if (lab.kind === 'decision') return <DecisionLab lab={lab} artifact={artifact?.kind === 'decision' ? artifact : undefined} onChange={onChange} />;
  if (lab.kind === 'code') return <CodeLab lab={lab} artifact={artifact?.kind === 'code' ? artifact : undefined} onChange={onChange} />;
  if (lab.kind === 'pipeline') return <PipelineLab lab={lab} artifact={artifact?.kind === 'pipeline' ? artifact : undefined} onChange={onChange} />;
  if (lab.kind === 'threshold') return <ThresholdLab lab={lab} artifact={artifact?.kind === 'threshold' ? artifact : undefined} onChange={onChange} />;
  return <SequenceLab lab={lab} artifact={artifact?.kind === 'sequence' ? artifact : undefined} onChange={onChange} />;
}

export function ExploreLabs({ labs }: { labs: LabCase[] }) {
  const [selected, setSelected] = useState(labs[0].id);
  const lab = labs.find(item => item.id === selected) ?? labs[0];
  return <section className="card lesson-sim">
    <h2>{ui.title}</h2>
    <label className="lesson-field"><span>{ui.case}</span>
      <select value={lab.id} onChange={event => setSelected(event.target.value)}>
        {labs.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
      </select>
    </label>
    <GameLab key={lab.id} lab={lab} />
  </section>;
}

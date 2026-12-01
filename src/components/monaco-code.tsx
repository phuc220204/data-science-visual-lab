'use client';

import { useEffect, useRef, useState } from 'react';
import type * as Monaco from 'monaco-editor';
import ui from '@/data/m3-ui.vi.json';

type AmdLoader = {
  (modules: string[], ready: () => void, failure: (error: unknown) => void): void;
  config(options: { paths: Record<string, string> }): void;
};
const root = '/runtime-assets/monaco/vs';
let pending: Promise<typeof Monaco> | undefined;

function loadEditor(): Promise<typeof Monaco> {
  if (!pending) pending = new Promise((resolve, reject) => {
    const host = (window as Window) as Window & { require?: AmdLoader; monaco?: typeof Monaco };
    if (host.monaco) { resolve(host.monaco); return; }
    const script = document.createElement('script');
    script.src = `${root}/loader.js`;
    script.onerror = () => reject(new Error('loader'));
    script.onload = () => {
      if (!host.require) { reject(new Error('loader')); return; }
      host.require.config({ paths: { vs: root } });
      host.require(['vs/editor/editor.main'], () => {
        if (host.monaco) resolve(host.monaco);
        else reject(new Error('editor'));
      }, reject);
    };
    document.head.append(script);
  });
  return pending;
}

export function MonacoCode({ source, language, onChange }: {
  source: string; language: string; onChange: (value: string) => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const changed = useRef(onChange);
  const initial = useRef(source);
  const editor = useRef<Monaco.editor.IStandaloneCodeEditor | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');

  useEffect(() => { changed.current = onChange; }, [onChange]);
  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => { if (active && !editor.current) setState('failed'); }, 10000);
    void loadEditor().then(api => {
      if (!active || !container.current) return;
      window.clearTimeout(timer);
      const instance = api.editor.create(container.current, {
        value: initial.current, language, ariaLabel: ui.code.input,
        minimap: { enabled: false }, automaticLayout: true, wordWrap: 'on',
        tabFocusMode: true, scrollBeyondLastLine: false,
      });
      editor.current = instance;
      instance.onDidChangeModelContent(() => changed.current(instance.getValue().slice(0, 32000)));
      setState('ready');
    }).catch(() => { if (active) setState('failed'); });
    return () => {
      active = false;
      window.clearTimeout(timer);
      const instance = editor.current;
      const model = instance?.getModel();
      instance?.dispose();
      model?.dispose();
      editor.current = null;
    };
  }, [language]);
  useEffect(() => {
    const instance = editor.current;
    if (instance && instance.getValue() !== source) instance.setValue(source);
  }, [source, state]);

  return <>
    {state !== 'ready' && <p role="status">{state === 'failed' ? ui.code.editorError : ui.code.editorLoading}</p>}
    <div className="workbench-monaco" ref={container} hidden={state !== 'ready'} />
  </>;
}

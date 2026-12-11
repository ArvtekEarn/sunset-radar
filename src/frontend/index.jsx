import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Box, Stack, Inline, Heading, Text, TextArea, Textfield, Button, DynamicTable, Lozenge, SectionMessage, Checkbox, Link, Spinner, Strong,
} from '@forge/react';
import { invoke } from '@forge/bridge';

const APPEARANCE = { critical: 'removed', high: 'moved', medium: 'new', unknown: 'default', ok: 'success' };
const SAMPLE = JSON.stringify({ name: 'demo-service', dependencies: { request: '^2.88.0', moment: '^2.29.4', express: '^4.19.2', 'node-sass': '^9.0.0', tslint: '^6.1.3' } }, null, 2);

const head = { cells: [
  { key: 'risk', content: 'Risk', isSortable: true },
  { key: 'pkg', content: 'Package', isSortable: true },
  { key: 'last', content: 'Last release', isSortable: true },
  { key: 'why', content: 'Why' },
  { key: 'next', content: 'Suggested successor' },
] };
const ORDER = { critical: 0, high: 1, medium: 2, unknown: 3, ok: 4 };

function Rows(results) {
  return results.map((r, i) => ({
    key: `${r.ecosystem}:${r.name}:${i}`,
    cells: [
      { key: ORDER[r.risk], content: <Lozenge appearance={APPEARANCE[r.risk]} isBold={r.risk === 'critical'}>{r.risk}</Lozenge> },
      { key: r.name, content: r.link ? <Link href={r.link} openNewTab>{`${r.name}${r.latest ? '@' + r.latest : ''}`}</Link> : r.name },
      { key: r.lastRelease || '', content: r.lastRelease ? r.lastRelease.slice(0, 10) : '—' },
      { key: 'why', content: r.reasons.join(' ') },
      { key: 'next', content: r.successor || '' },
    ],
  }));
}

const App = () => {
  const [state, setState] = useState(null);
  const [text, setText] = useState('');
  const [filename, setFilename] = useState('package.json');
  const [report, setReport] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    invoke('getState').then((s) => {
      setState(s);
      if (s.manifest) { setText(s.manifest.text); setFilename(s.manifest.filename || ''); }
      if (s.scan) setReport(s.scan);
    });
  }, []);

  const scan = async (save) => {
    setBusy(true); setMsg(null);
    const r = await invoke('scan', { text, filename, save });
    setBusy(false);
    if (r.error) { setMsg({ appearance: 'error', text: r.error }); return; }
    setReport(r);
    if (save) setMsg({ appearance: 'success', text: 'Saved. Sunset Radar rescans this manifest every week.' });
  };

  const create = async () => {
    setBusy(true); setMsg(null);
    const r = await invoke('createIssues', { results: report.results, filename });
    setBusy(false);
    if (r.error) { setMsg({ appearance: 'error', text: r.error }); return; }
    const made = r.created.map((c) => c.key).join(', ');
    const dup = r.skipped.filter((s) => s.key).map((s) => `${s.name} (${s.key})`).join(', ');
    setMsg({ appearance: 'success', text: `Created ${r.created.length} task(s)${made ? ': ' + made : ''}.${dup ? ' Already tracked: ' + dup + '.' : ''}` });
  };

  const toggleAuto = async (autoCreate) => {
    await invoke('setSettings', { autoCreate });
    setState({ ...state, settings: { autoCreate } });
  };

  if (!state) return <Spinner label="Loading Sunset Radar" />;
  const c = report && report.counts;
  const actionable = c ? c.critical + c.high : 0;

  return (
    <Stack space="space.200">
      <Text>Find the dependencies your project relies on that are deprecated, archived or no longer maintained, before they break. Paste a package.json, requirements.txt or pyproject.toml.</Text>
      <Inline space="space.100" alignBlock="end">
        <Box xcss={{ width: '240px' }}><Textfield label="File name" value={filename} onChange={(e) => setFilename(e.target.value)} /></Box>
        <Button appearance="subtle" onClick={() => { setText(SAMPLE); setFilename('package.json'); }}>Use a sample</Button>
      </Inline>
      <TextArea label="Manifest" value={text} onChange={(e) => setText(e.target.value)} placeholder='{ "dependencies": { ... } }' minimumRows={8} isMonospaced />
      <Inline space="space.100">
        <Button appearance="primary" isDisabled={busy || !text.trim()} onClick={() => scan(false)}>Scan</Button>
        <Button isDisabled={busy || !text.trim()} onClick={() => scan(true)}>Save and rescan weekly</Button>
        {busy && <Spinner size="small" />}
      </Inline>
      {msg && <SectionMessage appearance={msg.appearance}><Text>{msg.text}</Text></SectionMessage>}
      {report && (
        <Stack space="space.100">
          <Heading size="small">{`${report.results.length} dependencies · scanned ${report.scannedAt.slice(0, 16).replace('T', ' ')} UTC`}</Heading>
          <Inline space="space.100">
            <Lozenge appearance="removed" isBold>{`${c.critical} critical`}</Lozenge>
            <Lozenge appearance="moved">{`${c.high} high`}</Lozenge>
            <Lozenge appearance="new">{`${c.medium} medium`}</Lozenge>
            <Lozenge>{`${c.unknown} unknown`}</Lozenge>
            <Lozenge appearance="success">{`${c.ok} ok`}</Lozenge>
          </Inline>
          {report.truncated > 0 && <Text>{`${report.truncated} more dependencies were not scanned (limit 120).`}</Text>}
          <Inline space="space.100" alignBlock="center">
            <Button appearance="warning" isDisabled={busy || actionable === 0} onClick={create}>{`Create Jira tasks for ${actionable} critical/high`}</Button>
            <Checkbox label="Weekly rescan creates tasks for new critical/high findings" isChecked={!!state.settings.autoCreate} onChange={(e) => toggleAuto(e.target.checked)} />
          </Inline>
          <DynamicTable head={head} rows={Rows(report.results)} rowsPerPage={25} defaultSortKey="risk" defaultSortOrder="ASC" />
          <Text><Strong>Data:</Strong> deps.dev (Open Source Insights) and OpenSSF Scorecard. Ask the Sunset Radar agent in Rovo to explain a finding or plan a migration.</Text>
        </Stack>
      )}
    </Stack>
  );
};

ForgeReconciler.render(<React.StrictMode><App /></React.StrictMode>);

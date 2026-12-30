import fs from 'node:fs';
import { performance } from 'node:perf_hooks';
import { gzipSync } from 'node:zlib';
import { createElement as h } from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
try {
  const { default: Registry, FieldRow } = await server.ssrLoadModule('/src/features/dashboard/FieldRegistry.jsx');
  const { createDataset } = await server.ssrLoadModule('/src/shared/api.js');
  const { analyzeFields } = await server.ssrLoadModule('/src/domain/registry.js');
  const fields = analyzeFields(createDataset(2400), 0);
  const onSelect = () => {};
  const full = () => h('table', null, h('tbody', null, fields.map((field, i) => h(FieldRow, { key: field.id, field, selected: field.id === '01', onSelect, rowIndex: i + 2 }))));
  const virtual = () => h(Registry, { fields, selected: '01', onSelect });
  function measure(make) {
    for (let i = 0; i < 5; i++) renderToString(make());
    const samples = [];
    let html;
    for (let i = 0; i < 30; i++) {
      const start = performance.now();
      html = renderToString(make());
      samples.push(performance.now() - start);
    }
    samples.sort((a,b) => a-b);
    return { medianMs: Number(((samples[14] + samples[15]) / 2).toFixed(3)), htmlBytes: Buffer.byteLength(html), dataRows: (html.match(/aria-selected=/g) || []).length };
  }
  const before = measure(full);
  const after = measure(virtual);
  const manifest = JSON.parse(fs.readFileSync('dist/.vite/manifest.json', 'utf8'));
  function bundle(entry) {
    const seen = new Set();
    function visit(key) { if (seen.has(key)) return; seen.add(key); for (const dep of manifest[key].imports || []) visit(dep); }
    visit(entry);
    const files = [...seen].map(key => manifest[key].file).filter(file => file.endsWith('.js'));
    return { files, rawBytes: files.reduce((sum,file) => sum + fs.statSync('dist/' + file).size, 0), gzipBytes: files.reduce((sum,file) => sum + gzipSync(fs.readFileSync('dist/' + file)).length, 0) };
  }
  const results = { measuredAt: new Date().toISOString(), runtime: process.version, platform: process.platform, records: fields.length, samples: 30, warmups: 5,
    scope: 'Node SSR table microbenchmark, not browser React commits, Lighthouse, INP or full dashboard timing', before, after,
    medianReductionPercent: Number(((before.medianMs - after.medianMs) / before.medianMs * 100).toFixed(2)),
    initialJavaScript: { before: bundle('baseline.html'), after: bundle('index.html') } };
  fs.mkdirSync('docs', { recursive: true });
  fs.writeFileSync('docs/measurements.json', JSON.stringify(results, null, 2) + '\n');
  console.log(JSON.stringify(results, null, 2));
} finally { await server.close(); }

import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';
test('registry renders a bounded number of records and map handles missing key', async () => {
  const server = await createServer({ configLoader: 'native', envFile: false, optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, ws: false, hmr: false }, appType: 'custom' });
  try {
    const { default: Registry } = await server.ssrLoadModule('/src/features/dashboard/FieldRegistry.jsx');
    const { default: GisMap } = await server.ssrLoadModule('/src/features/dashboard/GisMap.jsx');
    const { createDataset } = await server.ssrLoadModule('/src/shared/api.js');
    const { analyzeFields } = await server.ssrLoadModule('/src/domain/registry.js');
    const html = renderToString(createElement(Registry, { fields: analyzeFields(createDataset(2400), 0), selected: '01', onSelect() {} }));
    assert.equal((html.match(/aria-selected=/g) || []).length, 12);
    assert.ok(html.includes('aria-rowcount="2401"'));
    const empty = renderToString(createElement(Registry, { fields: [], onSelect() {} }));
    assert.ok(empty.includes('Участки не найдены'));
    if (!process.env.VITE_2GIS_MAP_KEY) assert.ok(renderToString(createElement(GisMap, {})).includes('Подключение 2ГИС подготовлено'));
  } finally { await server.close(); }
});

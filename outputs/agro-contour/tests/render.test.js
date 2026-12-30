import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';

test('application modules render with injected API', async () => {
  const server = await createServer({ configLoader: 'native', optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, ws: false, hmr: false }, appType: 'custom' });
  try {
    const { StoreProvider } = await server.ssrLoadModule('/src/app/Store.jsx');
    const { createMockApi } = await server.ssrLoadModule('/src/shared/api.js');
    const { MemoryRouter } = await server.ssrLoadModule('/tests/fixtures/router.js');
    const { AppRoutes } = await server.ssrLoadModule('/src/app/App.jsx');
    for (const [role, entry, denied] of [
      ['user', '/projects', true], ['user', '/admin', true],
      ['manager', '/projects', false], ['manager', '/admin', true],
      ['admin', '/projects', false], ['admin', '/admin', false],
    ]) {
      const html = renderToString(createElement(StoreProvider, { api: createMockApi() },
        createElement(MemoryRouter, { initialEntries: [entry] },
          createElement(AppRoutes, { role }))));
      assert.ok(html.includes(denied ? 'Доступ запрещён' : 'Загрузка раздела'), role + ' ' + entry);
    }
    for (const [path, expected] of [
      ['/src/features/projects/Projects.jsx', 'Новый проект'],
      ['/src/features/account/Account.jsx', 'Войти в деморежим'],
    ]) {
      const { default: Component } = await server.ssrLoadModule(path);
      const html = renderToString(createElement(StoreProvider, { api: createMockApi() }, createElement(Component)));
      assert.ok(html.includes(expected), `Expected rendered text from ${path}`);
    }
  } finally {
    await server.close();
  }
});

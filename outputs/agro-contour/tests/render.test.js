import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';

test('application modules render with injected API', async () => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
  try {
    const { StoreProvider } = await server.ssrLoadModule('/src/app/Store.jsx');
    const { createMockApi } = await server.ssrLoadModule('/src/shared/api.js');
    for (const [path, expected] of [
      ['/src/app/App.jsx', 'Загружаем пространственные данные'],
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

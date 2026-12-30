import test from 'node:test';
import assert from 'node:assert/strict';
import { createRegistryStore, searchFields } from '../src/app/registryStore.js';
import { createDataset, createMockApi } from '../src/shared/api.js';

const criteria = { query: '', risk: 'all', protection: 0 };

test('registry ignores an older response that completes after the current search', async () => {
  const pending = [];
  const store = createRegistryStore({
    getFields: () => new Promise(resolve => pending.push(resolve)),
  });
  const older = store.dispatch(searchFields(criteria));
  const newer = store.dispatch(searchFields({ ...criteria }));
  assert.equal(store.getState().registry.status, 'loading');
  const fields = createDataset();
  pending[1]([fields[1]]);
  await newer;
  pending[0](fields);
  await older;
  assert.equal(store.getState().registry.status, 'success');
  assert.deepEqual(store.getState().registry.fields.map(field => field.id), ['02']);
});

test('registry exposes API failure and recovers on retry', async () => {
  const api = createMockApi({ delay: 0 });
  let fail = true;
  const store = createRegistryStore({
    getFields: options => api.getFields({ ...options, fail }),
  });
  await store.dispatch(searchFields(criteria));
  assert.equal(store.getState().registry.status, 'error');
  assert.ok(store.getState().registry.error);
  fail = false;
  await store.dispatch(searchFields(criteria));
  assert.equal(store.getState().registry.status, 'success');
  assert.equal(store.getState().registry.error, '');
});

test('cancelling a registry request clears loading without showing an error', async () => {
  const store = createRegistryStore(createMockApi());
  const request = store.dispatch(searchFields(criteria));
  request.abort();
  await request;
  assert.equal(store.getState().registry.status, 'idle');
  assert.equal(store.getState().registry.error, '');
});


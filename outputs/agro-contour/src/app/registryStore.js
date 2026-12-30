import { configureStore, createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { analyzeFields, filterFields } from '../domain/registry.js';

export const searchFields = createAsyncThunk(
  'registry/search',
  async ({ query, risk, protection }, { extra: api, signal }) => {
    const fields = await api.getFields({ signal });
    return filterFields(analyzeFields(fields, protection), query, risk);
  }
);

const registry = createSlice({
  name: 'registry',
  initialState: { fields: [], status: 'idle', error: '', requestId: null },
  reducers: {},
  extraReducers: builder => builder
    .addCase(searchFields.pending, (state, action) => {
      state.status = 'loading';
      state.error = '';
      state.requestId = action.meta.requestId;
    })
    .addCase(searchFields.fulfilled, (state, action) => {
      if (state.requestId !== action.meta.requestId) return;
      state.fields = action.payload;
      state.status = 'success';
      state.requestId = null;
    })
    .addCase(searchFields.rejected, (state, action) => {
      if (state.requestId !== action.meta.requestId) return;
      state.status = action.meta.aborted ? 'idle' : 'error';
      state.error = action.meta.aborted ? '' : action.error.message;
      state.requestId = null;
    }),
});

export function createRegistryStore(api) {
  return configureStore({
    reducer: { registry: registry.reducer },
    middleware: getDefaultMiddleware => getDefaultMiddleware({ thunk: { extraArgument: api } }),
  });
}

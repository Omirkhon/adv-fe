import { createContext, useContext, useEffect, useReducer } from 'react';
const Context = createContext(null);
const initial = { fields: [], status: 'loading', error: '', protection: 0, selected: '01', projects: [{ id: 'initial', name: 'Лесополоса северного контура', fieldId: '01', done: false }], notifications: ['Демонстрационные участки готовы к анализу'], profile: null, compact: false };
function reducer(state, action) {
  switch (action.type) {
    case 'loading': return { ...state, status: 'loading', error: '' };
    case 'loaded': return { ...state, status: 'success', fields: action.fields };
    case 'addField': return { ...state, fields: [...state.fields, action.field] };
    case 'error': return { ...state, status: 'error', error: action.error };
    case 'set': return { ...state, [action.key]: action.value };
    case 'addProject': return { ...state, projects: [...state.projects, action.project], notifications: [`Создан проект «${action.project.name}»`, ...state.notifications].slice(0, 10) };
    case 'toggleProject': return { ...state, projects: state.projects.map(p => p.id === action.id ? { ...p, done: !p.done } : p) };
    default: return state;
  }
}
export function StoreProvider({ api, children }) {
  const [state, dispatch] = useReducer(reducer, initial);
  useEffect(() => {
    const controller = new AbortController();
    api.getFields({ signal: controller.signal }).then(fields => dispatch({ type: 'loaded', fields })).catch(e => { if (e.name !== 'AbortError') dispatch({ type: 'error', error: e.message }); });
    return () => controller.abort();
  }, [api]);
  async function reload(fail = false) {
    dispatch({ type: 'loading' });
    try { dispatch({ type: 'loaded', fields: await api.getFields({ fail }) }); }
    catch (e) { dispatch({ type: 'error', error: e.message }); }
  }
  function addField(role, data) {
    if (state.status !== 'success') throw new Error('Дождитесь загрузки участков.');
    const field = api.addField(role, data);
    dispatch({ type: 'addField', field });
    return field;
  }
  return <Context.Provider value={{ state, dispatch, reload, addField }}>{children}</Context.Provider>;
}
export function useStore() { const store = useContext(Context); if (!store) throw new Error('StoreProvider отсутствует'); return store; }

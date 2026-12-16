import { useState } from 'react';
import { useStore } from '../../app/Store';
export default function Projects() {
  const { state, dispatch } = useStore();
  const [name, setName] = useState('');
  const [fieldId, setFieldId] = useState('01');
  const [error, setError] = useState('');
  function submit(e) {
    e.preventDefault();
    if (name.trim().length < 3 || name.trim().length > 100) { setError('Введите название от 3 до 100 символов.'); return; }
    if (!state.fields.some(f => f.id === fieldId)) { setError('Выберите доступный участок.'); return; }
    dispatch({ type: 'addProject', project: { id: crypto.randomUUID(), name: name.trim(), fieldId, done: false } }); setName(''); setError('');
  }
  return <><div className="page-heading"><div><div className="eyebrow">ПЛАНИРОВАНИЕ / МЕРОПРИЯТИЯ</div><h1>Защита начинается с плана<span>.</span></h1><p>Проекты противоэрозионного обустройства</p></div></div><div className="projects-grid"><section className="panel"><h2>Новый проект</h2><form onSubmit={submit}><label>Название мероприятия<input value={name} onChange={e => setName(e.target.value)} maxLength={100} placeholder="Например, посадка лесополосы" required/></label><label>Участок<select value={fieldId} onChange={e => setFieldId(e.target.value)}>{state.fields.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}</select></label>{error && <p role="alert">{error}</p>}<button disabled={state.status !== 'success'}>+ Создать проект</button></form><p className="muted">Проекты хранятся в памяти текущей сессии. Отметка выполнения не меняет параметры сценария.</p></section><section className="panel"><h2>План мероприятий <span className="tag">{state.projects.length}</span></h2>{state.projects.map(p => <label className="project-item" key={p.id}><input type="checkbox" checked={p.done} onChange={() => dispatch({ type: 'toggleProject', id: p.id })}/><span><b className={p.done ? 'completed' : ''}>{p.name}</b><small>{state.fields.find(f => f.id === p.fieldId)?.name ?? 'Загрузка участка…'} · {p.done ? 'Завершён' : 'В работе'}</small></span></label>)}</section></div></>;
}

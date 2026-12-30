import { lazy, memo, Suspense, useCallback, useMemo, useState } from 'react';
import { canAccess } from '../../app/permissions.js';
import AddFieldForm from './AddFieldForm';
import FieldRegistry from './FieldRegistry';
import { useNavigate, useParams, useSearchParams } from 'react-router';
import { useRegistrySearch } from './useRegistrySearch.js';
const GisMap = lazy(() => import('./GisMap')); 
import { useStore } from '../../app/Store';
import { assessRisk, riskLabels, summarize } from '../../domain/erosion';

export default function Dashboard({ role }) {
  const { state, dispatch, reload, addField } = useStore();
  const navigate = useNavigate();
  const { fieldId = '01' } = useParams();
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const risk = params.get('risk');
  const filter = Object.hasOwn(riskLabels, risk) ? risk : 'all';
  const search = useRegistrySearch(query, filter, state.protection, state.fields.length);

  function updateFilter(key, value, replace = false) {
    setParams(previous => {
      const next = new URLSearchParams(previous);
      if (value) next.set(key, value);
      else next.delete(key);
      return next;
    }, { replace });
  }
  const [focus, setFocus] = useState(0);
  const summary = useMemo(() => summarize(state.fields, state.protection), [state.fields, state.protection]);
  const onSelect = useCallback(id => {
    navigate({ pathname: '/dashboard/fields/' + id, search: params.toString() });
    setFocus(value => value + 1);
  }, [navigate, params]);
  const selected = state.fields.find(field => field.id === fieldId);
  const visible = search.fields;
  function exportData() {
    const data = { type: 'FeatureCollection', metadata: { demo: true, coordinateSystem: 'WGS84', synthetic: true, protection: state.protection }, features: state.fields.map(f => ({ type: 'Feature', properties: { id: f.id, name: f.name, locality: f.locality, areaHa: f.area, ...assessRisk(f, state.protection) }, geometry: { type: 'Polygon', coordinates: f.coordinates } })) };
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = 'agro-contour-demo.geojson'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <>
    <div className="page-heading"><div><div className="eyebrow">РАБОЧЕЕ ПРОСТРАНСТВО / ОБЗОР</div><h1>Территория под контролем<span>.</span></h1><p>Пространственный анализ и защита агроландшафтов от ветровой эрозии</p></div><button className="secondary" onClick={exportData} disabled={state.status !== 'success'}>↓ Экспорт данных</button></div>
    <div className="notice"><span className="live-dot"/> Учебный полигон · Демонстрационные данные <span>Сезон 2026</span></div>
    <div className="stats"><Metric label="Площадь исследования" value={summary.area.toLocaleString('ru')} unit="га" foot={`${state.fields.length.toLocaleString('ru')} агроландшафтных контуров`}/><Metric label="Высокий риск эрозии" value={summary.highArea} unit="га" foot="Приоритет защитных мероприятий" warm/><Metric label="Средний индекс риска" value={summary.average} unit="/ 100" foot="Средневзвешенный по площади"/><Metric label="Защитные мероприятия" value={state.projects.length} unit="проект" foot={`${state.projects.filter(p => p.done).length} завершено · в текущем пространстве`}/></div>
    {state.status === 'loading' ? <div className="empty" role="status">Загружаем пространственные данные…</div> : state.status === 'error' ? <div className="empty" role="alert">{state.error}<button onClick={() => reload()}>Повторить загрузку</button></div> : <div className="analysis-grid"><section className="panel map-panel"><div className="panel-heading"><div><h2>Карта зонирования</h2><p>Выберите контур для подробного анализа</p></div></div><Suspense fallback={<p role="status">Загрузка модуля карты…</p>}><GisMap fields={visible} selected={fieldId} focus={focus} onSelect={onSelect}/></Suspense></section>
    <section className="panel detail"><div className="eyebrow">ПАСПОРТ УЧАСТКА / {fieldId}</div>{!selected && <p role="status">Участок не найден.</p>}{selected && <><h2>{selected.name}</h2><p>{selected.area} га · окрестности: {selected.locality}</p><div className={`risk-box ${assessRisk(selected, state.protection).level}`}><span>Индекс риска</span><strong>{assessRisk(selected, state.protection).score}<small>/100</small></strong><span>{riskLabels[assessRisk(selected, state.protection).level]} риск</span></div><h3>Факторы воздействия</h3>{[['Скорость ветра', `${selected.wind} м/с`], ['Песчаная фракция', `${selected.sand}%`], ['Растительный покров', `${selected.vegetation}%`], ['Уклон поверхности', `${selected.slope}°`]].map(([label, value]) => <div className="factor" key={label}><span>{label}</span><b>{value}</b></div>)}<div className="recommendation"><b>↗ Рекомендуемые меры</b><p>{assessRisk(selected, state.protection).level === 'high' ? 'Лесополосы, сохранение стерни и полосное размещение культур.' : 'Поддержание растительного покрова и мониторинг открытой почвы.'}</p></div></>}</section></div>}
    <section className="panel scenario"><div><div className="eyebrow">СЦЕНАРНОЕ МОДЕЛИРОВАНИЕ</div><h2>Что изменит защита почвы?</h2><p>Снижение индекса применяется ко всем контурам.</p></div><label>Условный эффект мер <b>{state.protection}%</b><input type="range" min="0" max="80" step="5" value={state.protection} onChange={e => dispatch({ type: 'set', key: 'protection', value: Number(e.target.value) })}/><span>Без мер <span>Комплексная защита</span></span></label></section>
    {state.status === 'success' && canAccess(role, 'addField') && <AddFieldForm onAdd={data => {
      const field = addField(role, data);
      navigate('/dashboard/fields/' + field.id);
      setFocus(value => value + 1);
    }}/>}
    <section className="panel"><div className="panel-heading"><div><h2>Реестр контуров</h2><p>Сравнение факторов и приоритетов защиты</p></div><div className="filters"><input aria-label="Поиск участков" placeholder="Поиск участка…" value={query} onChange={e => updateFilter('q', e.target.value, true)}/><select aria-label="Фильтр риска" value={filter} onChange={e => updateFilter('risk', e.target.value === 'all' ? '' : e.target.value)}><option value="all">Все уровни риска</option>{Object.entries(riskLabels).map(([k,v]) => <option key={k} value={k}>{v}</option>)}</select></div></div>{search.status === 'error' ? <p role="alert">{search.error} <button onClick={search.retry}>Повторить поиск</button></p> : search.status === 'success' ? <FieldRegistry fields={visible} selected={fieldId} onSelect={onSelect}/> : <p role="status">Поиск участков…</p>}</section>
  </>;
}
const Metric = memo(function Metric({ label, value, unit, foot, warm }) { return <section className={`metric ${warm ? 'warm' : ''}`}><span>{label}</span><div><strong>{value}</strong> <small>{unit}</small></div><p>{foot}</p></section>; });

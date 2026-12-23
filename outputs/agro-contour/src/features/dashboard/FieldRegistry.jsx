import { memo, useLayoutEffect, useRef, useState } from 'react';
import { riskLabels } from '../../domain/erosion';
import { getWindow, ROW_HEIGHT, VIEWPORT_HEIGHT } from '../../domain/registry';
export const FieldRow = memo(function FieldRow({ field, selected, onSelect, rowIndex }) {
  return <tr aria-rowindex={rowIndex} aria-selected={selected} style={{ height: ROW_HEIGHT }}>
    <td><button className="text-button" onClick={() => onSelect(field.id)}>{field.name}</button></td>
    <td>{field.area} га</td><td>{field.wind} м/с</td><td>{field.vegetation}%</td>
    <td>{field.risk.score}</td><td><span className={'badge ' + field.risk.level}>{riskLabels[field.risk.level]}</span></td>
  </tr>;
});
export default memo(function FieldRegistry({ fields, selected, onSelect }) {
  const [scrollTop, setScrollTop] = useState(0);
  const viewport = useRef(null);
  useLayoutEffect(() => { viewport.current.scrollTop = 0; setScrollTop(0); }, [fields]);
  const window = getWindow(fields.length, scrollTop);
  return <div ref={viewport} className="table-wrap virtual-registry" style={{ height: VIEWPORT_HEIGHT }}
    tabIndex={0} role="region" aria-label="Прокручиваемый реестр участков"
    onScroll={event => setScrollTop(event.currentTarget.scrollTop)}>
    <table aria-rowcount={fields.length + 1}><thead><tr aria-rowindex={1}><th>Участок</th><th>Площадь</th><th>Ветер</th><th>Покров</th><th>Индекс</th><th>Зона риска</th></tr></thead>
    <tbody>{window.top > 0 && <tr aria-hidden="true"><td colSpan={6} style={{ height: window.top, padding: 0, border: 0 }}/></tr>}
    {fields.slice(window.start, window.end).map((field, index) => <FieldRow key={field.id} field={field} selected={field.id === selected} onSelect={onSelect} rowIndex={window.start + index + 2}/>)}
    {window.bottom > 0 && <tr aria-hidden="true"><td colSpan={6} style={{ height: window.bottom, padding: 0, border: 0 }}/></tr>}</tbody></table>
    {!fields.length && <p className="empty">Участки не найдены. Измените поиск или фильтр.</p>}
  </div>;
});

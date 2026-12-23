import { assessRisk } from './erosion.js';
export const ROW_HEIGHT = 56;
export const VIEWPORT_HEIGHT = 448;
export function getWindow(count, scrollTop, rowHeight = ROW_HEIGHT, height = VIEWPORT_HEIGHT, overscan = 4) {
  const first = Math.max(0, Math.min(count - 1, Math.floor(scrollTop / rowHeight)));
  const start = Math.max(0, first - overscan);
  const end = Math.min(count, first + Math.ceil(height / rowHeight) + overscan);
  return { start, end, top: start * rowHeight, bottom: (count - end) * rowHeight };
}
export function analyzeFields(fields, protection) {
  return fields.map(field => ({ ...field, risk: assessRisk(field, protection) }));
}
export function filterFields(fields, query, level) {
  const normalized = query.trim().toLocaleLowerCase('ru');
  return fields.filter(field => (level === 'all' || field.risk.level === level)
    && field.name.toLocaleLowerCase('ru').includes(normalized));
}

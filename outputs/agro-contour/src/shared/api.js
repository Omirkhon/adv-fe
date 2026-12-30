import { canAccess } from '../app/permissions.js';

const fields = [
  { id: '01', name: 'Северное поле', area: 248, wind: 17, sand: 78, vegetation: 18, slope: 3, points: '110,75 300,50 322,175 145,205' },
  { id: '02', name: 'Степной участок', area: 186, wind: 14, sand: 66, vegetation: 32, slope: 5, points: '320,52 492,84 466,206 338,174' },
  { id: '03', name: 'Прибрежное поле', area: 154, wind: 9, sand: 34, vegetation: 76, slope: 2, points: '510,88 665,138 632,250 481,208' },
  { id: '04', name: 'Центральное поле', area: 312, wind: 12, sand: 55, vegetation: 42, slope: 4, points: '148,224 320,194 366,330 187,369 116,304' },
  { id: '05', name: 'Южный контур', area: 221, wind: 16, sand: 82, vegetation: 22, slope: 6, points: '342,196 467,225 524,350 389,390' },
  { id: '06', name: 'Зелёная долина', area: 179, wind: 7, sand: 28, vegetation: 85, slope: 2, points: '484,227 628,267 591,405 539,365' },
];
// Two rows of neighboring demo parcels east of Zhalagash, in [longitude, latitude].
const demoRings = [
  [[64.733, 45.100], [64.751, 45.101], [64.750, 45.112], [64.732, 45.111]],
  [[64.752, 45.101], [64.769, 45.102], [64.769, 45.112], [64.751, 45.112]],
  [[64.770, 45.102], [64.786, 45.103], [64.788, 45.113], [64.770, 45.112]],
  [[64.733, 45.085], [64.752, 45.087], [64.751, 45.099], [64.733, 45.098]],
  [[64.753, 45.087], [64.770, 45.089], [64.769, 45.100], [64.752, 45.099]],
  [[64.771, 45.089], [64.786, 45.091], [64.786, 45.101], [64.770, 45.100]],
];

export function createDataset(count = demoRings.length) {
  if (!Number.isInteger(count) || count < 0 || count > 100000) throw new RangeError('Invalid record count');
  const columns = Math.ceil(Math.sqrt(count));
  const step = 0.24 / columns;
  return Array.from({ length: count }, (_, index) => {
    const template = fields[index % fields.length];
    const demoRing = demoRings[index];
    const longitude = 65.31 + (index % columns) * step;
    const latitude = 44.89 + Math.floor(index / columns) * step * 0.7;
    const ring = demoRing ? demoRing.map(point => [...point]) : [
      [longitude, latitude], [longitude + step * 0.82, latitude + step * 0.04],
      [longitude + step * 0.76, latitude + step * 0.58], [longitude + step * 0.04, latitude + step * 0.54],
    ];
    return { ...template, id: String(index + 1).padStart(2, '0'),
      locality: demoRing ? 'Жалагаш' : 'Кызылорда',
      name: demoRing ? template.name : template.name + ' №' + (index + 1),
      coordinates: [[...ring, [...ring[0]]]] };
  });
}
export function createMockApi({ delay = 650, count = demoRings.length } = {}) {
  const addedFields = [];
  return {
    addField(role, data) {
      if (!canAccess(role, 'addField')) throw new Error('Нет доступа к добавлению участков.');
      const field = { ...data, id: 'custom-' + (addedFields.length + 1) };
      addedFields.push(field);
      return field;
    },
    async getFields({ signal, fail = false } = {}) {
      await new Promise((resolve, reject) => {
        if (signal?.aborted) return reject(new DOMException('Aborted', 'AbortError'));
        const abort = () => { clearTimeout(timer); reject(new DOMException('Aborted', 'AbortError')); };
        const timer = setTimeout(() => { signal?.removeEventListener('abort', abort); resolve(); }, delay);
        signal?.addEventListener('abort', abort, { once: true });
      });
      if (fail) throw new Error('Не удалось загрузить участки. Повторите запрос.');
      return [...createDataset(count), ...addedFields];
    },
  };
}

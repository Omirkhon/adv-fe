const fields = [
  { id: '01', name: 'Северное поле', area: 248, wind: 17, sand: 78, vegetation: 18, slope: 3, points: '110,75 300,50 322,175 145,205' },
  { id: '02', name: 'Степной участок', area: 186, wind: 14, sand: 66, vegetation: 32, slope: 5, points: '320,52 492,84 466,206 338,174' },
  { id: '03', name: 'Прибрежное поле', area: 154, wind: 9, sand: 34, vegetation: 76, slope: 2, points: '510,88 665,138 632,250 481,208' },
  { id: '04', name: 'Центральное поле', area: 312, wind: 12, sand: 55, vegetation: 42, slope: 4, points: '148,224 320,194 366,330 187,369 116,304' },
  { id: '05', name: 'Южный контур', area: 221, wind: 16, sand: 82, vegetation: 22, slope: 6, points: '342,196 467,225 524,350 389,390' },
  { id: '06', name: 'Зелёная долина', area: 179, wind: 7, sand: 28, vegetation: 85, slope: 2, points: '484,227 628,267 591,405 539,365' },
];
const demoAreas = [
  { name: 'Жалагаш', longitude: 64.72, latitude: 45.09 },
  { name: 'Кызылорда', longitude: 65.31, latitude: 44.89 },
];

export function createDataset(count = 2400) {
  if (!Number.isInteger(count) || count < 0 || count > 100000) throw new RangeError('Invalid record count');
  const columns = Math.ceil(Math.sqrt(Math.max(count, 2400) / demoAreas.length));
  return Array.from({ length: count }, (_, index) => {
    const template = fields[index % fields.length];
    const areaIndex = Math.floor(index / fields.length) % demoAreas.length;
    const area = demoAreas[areaIndex];
    const localIndex = Math.floor(index / (fields.length * demoAreas.length)) * fields.length + index % fields.length;
    const step = 0.24 / columns;
    const longitude = area.longitude + (localIndex % columns) * step;
    const latitude = area.latitude + Math.floor(localIndex / columns) * step * 0.7;
    return { ...template, id: String(index + 1).padStart(2, '0'),
      locality: area.name,
      name: index < 6 ? template.name : template.name + ' №' + (index + 1),
      coordinates: [[[longitude, latitude], [longitude + step * 0.82, latitude + step * 0.04],
        [longitude + step * 0.76, latitude + step * 0.58], [longitude + step * 0.04, latitude + step * 0.54],
        [longitude, latitude]]] };
  });
}
export function createMockApi({ delay = 650, count = 2400 } = {}) {
  return { async getFields({ signal, fail = false } = {}) {
    await new Promise((resolve, reject) => {
      if (signal?.aborted) return reject(new DOMException('Aborted', 'AbortError'));
      const abort = () => { clearTimeout(timer); reject(new DOMException('Aborted', 'AbortError')); };
      const timer = setTimeout(() => { signal?.removeEventListener('abort', abort); resolve(); }, delay);
      signal?.addEventListener('abort', abort, { once: true });
    });
    if (fail) throw new Error('Не удалось загрузить участки. Повторите запрос.');
    return createDataset(count);
  } };
}

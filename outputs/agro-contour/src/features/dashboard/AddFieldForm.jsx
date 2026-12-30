import { useState } from 'react';

const measurements = [
  ['area', 'Площадь, га', 0.01],
  ['wind', 'Скорость ветра, м/с', 0, 40],
  ['sand', 'Песчаная фракция, %', 0, 100],
  ['vegetation', 'Растительный покров, %', 0, 100],
  ['slope', 'Уклон, °', 0, 90],

];

function parseBoundary(text, area) {
  const lines = text.replace(/[\u200B-\u200F\u202A-\u202E\u2060\u2066-\u2069]/g, '')
    .split(/\r?\n/).map(line => line.trim());
  const points = lines.flatMap((line, index) => {
    if (!line) return [];
    // A comma-separated pair copied from a map uses latitude first.
    const mapPair = line.match(/^([+-]?\d+(?:\.\d+)?),\s*([+-]?\d+(?:\.\d+)?)$/);
    const values = mapPair ? [mapPair[2], mapPair[1]] : line.split(/[\s;]+/);
    if (values.length !== 2 || !values.every(value => /^[+-]?\d+(?:[.,]\d+)?$/.test(value))) {
      throw new Error(`Строка ${index + 1}: введите долготу и широту через пробел или вставьте пару «широта, долгота» с карты.`);
    }
    const [longitude, latitude] = values.map(value => Number(value.replace(',', '.')));
    if (Math.abs(longitude) > 180 || Math.abs(latitude) > 90) {
      throw new Error(`Строка ${index + 1}: долгота должна быть от −180 до 180, широта от −90 до 90.`);
    }
    return [[longitude, latitude]];
  });
  if (points.length === 1) {
    const [longitude, latitude] = points[0];
    const halfSide = Math.sqrt(area * 10000) / 2;
    const latitudeOffset = halfSide / 111320;
    const longitudeOffset = latitudeOffset / Math.cos(latitude * Math.PI / 180);
    const west = longitude - longitudeOffset;
    const east = longitude + longitudeOffset;
    const south = latitude - latitudeOffset;
    const north = latitude + latitudeOffset;
    if (west < -180 || east > 180 || south < -90 || north > 90) {
      throw new Error('Для этой точки и площади укажите границу по вершинам.');
    }
    return [[[west, south], [east, south], [east, north], [west, north], [west, south]]];
  }
  if (points.length < 3) throw new Error('Для границы участка нужны минимум три вершины. Укажите ещё точки.');
  const first = points[0];
  if (points.length > 1 && String(points.at(-1)) === String(first)) points.pop();
  if (points.length < 3 || new Set(points.map(String)).size !== points.length) {
    throw new Error('Укажите хотя бы три разные вершины без повторов.');
  }
  const doubledArea = points.reduce((sum, [longitude, latitude], index) => {
    const [nextLongitude, nextLatitude] = points[(index + 1) % points.length];
    return sum + (longitude - first[0]) * (nextLatitude - first[1])
      - (nextLongitude - first[0]) * (latitude - first[1]);
  }, 0);
  if (Math.abs(doubledArea) < 1e-15) throw new Error('Проверьте порядок вершин и площадь контура.');
  return [[...points, first]];
}

export default function AddFieldForm({ onAdd }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');

  function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = form.get('name').trim();
    const locality = form.get('locality').trim();
    const factors = Object.fromEntries(
      measurements.map(([key]) => [key, Number(form.get(key))])
    );
    if (!name || !locality) {
      setError('Укажите название и населённый пункт.');
      return;
    }
    try {
      onAdd({
        name, locality, ...factors,
        coordinates: parseBoundary(form.get('boundary'), factors.area),
      });
      setOpen(false);
      setError('');
    } catch (failure) {
      setError(failure.message);
    }
  }

  return <section className="panel">
    <button type="button" aria-expanded={open} onClick={() => { setOpen(!open); setError(''); }}>
      {open ? 'Закрыть форму' : '+ Добавить участок'}
    </button>
    {open && <form onSubmit={submit}>
      <label>Название участка<input name="name" maxLength={100} required/></label>
      <label>Населённый пункт<input name="locality" maxLength={100} required/></label>
      <label>Координаты участка
        <textarea name="boundary" rows={5} maxLength={12000} required aria-describedby="boundary-help"
          placeholder={"51.152084, 71.339789"}/>
      </label>
      <p id="boundary-help">Вставьте одну пару из 2ГИС (широта, долгота). По указанной площади вокруг этой точки будет построена условная квадратная граница. Для своей границы вставьте минимум три вершины по порядку обхода, по одной на строку.</p>
      {measurements.map(([key, label, min, max]) =>
        <label key={key}>{label}<input name={key} type="number" step="any" min={min} max={max} required/></label>
      )}
      {error && <p role="alert">{error}</p>}
      <button type="submit">Сохранить участок</button>
    </form>}
  </section>;
}

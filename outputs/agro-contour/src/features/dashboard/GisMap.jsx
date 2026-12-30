import { memo, useEffect, useRef, useState } from 'react';
import { riskLabels } from '../../domain/erosion';
import { loadMapGL } from '../../shared/mapgl';

const colors = { low: '#57966b', medium: '#e5bc69', high: '#d78263' };

function fitFields(map, fields) {
  if (!fields.length) return;
  const southWest = [Infinity, Infinity];
  const northEast = [-Infinity, -Infinity];
  for (const field of fields) {
    for (const [lng, lat] of field.coordinates[0]) {
      southWest[0] = Math.min(southWest[0], lng);
      southWest[1] = Math.min(southWest[1], lat);
      northEast[0] = Math.max(northEast[0], lng);
      northEast[1] = Math.max(northEast[1], lat);
    }
  }
  map.fitBounds({ southWest, northEast }, {
    padding: { top: 32, right: 32, bottom: 32, left: 32 },
  });
}

export default memo(function GisMap({ fields = [], selected, focus, onSelect }) {
  const container = useRef(null);
  const [instance, setInstance] = useState(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const key = import.meta.env.VITE_2GIS_MAP_KEY?.trim();

  useEffect(() => {
    if (!key) return;
    let cancelled = false;
    let map;
    setError('');
    loadMapGL().then(api => {
      if (cancelled) return;
      map = new api.Map(container.current, { center: [65.1, 45], zoom: 9, key });
      setInstance({ api, map });
    }).catch(() => {
      if (!cancelled) setError('Не удалось загрузить карту 2ГИС. Проверьте подключение, ключ и поддержку WebGL.');
    });
    return () => { cancelled = true; map?.destroy(); };
  }, [key, attempt]);

  useEffect(() => {
    if (!instance) return;
    const { api, map } = instance;
    const polygons = [];
    try {
      for (const field of fields) {
        const polygon = new api.Polygon(map, {
          coordinates: field.coordinates,
          color: colors[field.risk.level],
          strokeColor: '#fff9e9',
          strokeWidth: 1,
        });
        polygons.push(polygon);
        polygon.on('click', () => onSelect(field.id));
      }
    } catch {
      setError('Не удалось отобразить контуры участков.');
    }
    return () => polygons.forEach(polygon => polygon.destroy());
  }, [instance, fields, onSelect]);

  const selectedField = fields.find(field => field.id === selected);
  const selectedCoordinates = selectedField?.coordinates;

  useEffect(() => {
    if (!instance || !selectedCoordinates) return;
    const { api, map } = instance;
    const outline = new api.Polyline(map, {
      coordinates: selectedCoordinates[0],
      color: '#17273e',
      width: 3,
    });
    return () => outline.destroy();
  }, [instance, selectedCoordinates]);

  useEffect(() => {
    if (instance && focus && selectedCoordinates) {
      fitFields(instance.map, [{ coordinates: selectedCoordinates }]);
    }
  }, [instance, focus, selectedCoordinates]);

  const overview = useRef(null);
  useEffect(() => {
    if (instance && fields.length && overview.current !== instance) {
      overview.current = instance;
      if (!focus) fitFields(instance.map, fields);
    }
  }, [instance, fields, focus]);

  if (!key) return <div className="gis-status" role="status"><b>Подключение 2ГИС подготовлено</b><p>Добавьте ключ Map Tiles API в VITE_2GIS_MAP_KEY файла .env.local и перезапустите приложение.</p><a href="https://platform.2gis.ru/" target="_blank" rel="noreferrer">Получить ключ 2ГИС ↗</a></div>;
  return <div>
    <div ref={container} className="gis-container" aria-label="Карта участков 2ГИС" />
    {!instance && !error && <p role="status">Загрузка 2ГИС…</p>}
    {error && <p className="gis-status" role="alert">{error} <button onClick={() => { setInstance(null); setAttempt(value => value + 1); }}>Повторить</button></p>}
    <div className="map-legend">{Object.entries(riskLabels).map(([level, label]) => <span key={level}><i style={{ background: colors[level] }} />{label}</span>)}</div>
    <div className="map-bottom">
      <span>Участков по фильтру: {fields.length}</span>
      <button className="secondary" disabled={!instance || !fields.length} onClick={() => fitFields(instance.map, fields)}>Показать все на карте</button>
    </div>
    <p className="gis-status">Кызылординская область, Казахстан. Границы и показатели участков учебные.</p>
  </div>;
});

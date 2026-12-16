export const riskLabels = { low: 'Низкий', medium: 'Умеренный', high: 'Высокий' };
export function assessRisk(field, protection = 0) {
  const { wind, sand, vegetation, slope } = field;
  for (const [name, value, max] of [['wind', wind, 40], ['sand', sand, 100], ['vegetation', vegetation, 100], ['slope', slope, 90], ['protection', protection, 80]]) {
    if (!Number.isFinite(value) || value < 0 || value > max) throw new RangeError(`Недопустимое значение: ${name}`);
  }
  const score = Math.round(Math.min(100, (wind / 20 * 35 + sand * .3 + (100 - vegetation) * .25 + slope / 90 * 10) * (1 - protection / 100)));
  return { score, level: score >= 65 ? 'high' : score >= 40 ? 'medium' : 'low' };
}
export function summarize(fields, protection) {
  const area = fields.reduce((sum, field) => sum + field.area, 0);
  return { area, highArea: fields.filter(f => assessRisk(f, protection).level === 'high').reduce((sum, f) => sum + f.area, 0), average: area ? Math.round(fields.reduce((sum, f) => sum + assessRisk(f, protection).score * f.area, 0) / area) : 0 };
}

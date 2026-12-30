import { canAccess, roles } from '../../app/permissions.js';
export default function Admin() {
  return <section className="panel">
    <h1>Управление доступом</h1>
    <table><thead><tr><th>Роль</th><th>Обзор и профиль</th><th>Проекты</th><th>Управление доступом</th></tr></thead>
      <tbody>{Object.entries(roles).map(([id, label]) => <tr key={id}>
        <th scope="row">{label}</th><td>Да</td>
        <td>{canAccess(id, 'projects') ? 'Да' : 'Нет'}</td>
        <td>{canAccess(id, 'admin') ? 'Да' : 'Нет'}</td>
      </tr>)}</tbody>
    </table>
  </section>;
}

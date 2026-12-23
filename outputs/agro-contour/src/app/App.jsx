import { lazy, Suspense, useState } from 'react';
import { useStore } from './Store';
const Dashboard = lazy(() => import('../features/dashboard/Dashboard'));
const Projects = lazy(() => import('../features/projects/Projects'));
const Account = lazy(() => import('../features/account/Account'));
const pages = [['dashboard', '◫', 'Обзор территории'], ['projects', '▤', 'Защитные проекты'], ['account', '⚙', 'Профиль и настройки']];
export default function App() {
  const [page, setPage] = useState('dashboard');
  const { state } = useStore();
  return <div className={`shell ${state.compact ? 'compact' : ''}`}><header className="site-header"><div className="workspace-label"></div><nav aria-label="Основная навигация">{pages.map(([id, icon, title]) => <button key={id} aria-current={page === id ? 'page' : undefined} className={page === id ? 'active' : ''} onClick={() => setPage(id)}><span>{icon}</span>{title}</button>)}</nav><div className="sidebar-note"><span>↗</span><h3>Устойчивый ландшафт</h3><p>От пространственных данных к решениям по защите почвы.</p><div className="mini-landscape">╱╱╱╱╱╱╱╱╱╱╱</div></div><div className="sidebar-foot"><span className="avatar">{(state.profile?.name ?? 'И')[0].toUpperCase()}</span><div>{state.profile?.name ?? 'Исследователь'}<small>Демонстрационная сессия</small></div></div></header><div className="workspace"><header className="topbar"><span>Агроландшафтная лаборатория <span className="separator">/</span> {pages.find(p => p[0] === page)[2]}</span><button className="notification-button" aria-label={`Уведомления: ${state.notifications.length}`} onClick={() => setPage('account')}>♧ <span>{state.notifications.length}</span></button></header><main><Suspense fallback={<p className="empty" role="status">Загрузка раздела…</p>}>{page === 'dashboard' ? <Dashboard/> : page === 'projects' ? <Projects/> : <Account/>}</Suspense><footer>АгроКонтур · Assignment 2 <span>Учебная модель. Для реального землеустройства требуется калибровка.</span></footer></main></div></div>;
}

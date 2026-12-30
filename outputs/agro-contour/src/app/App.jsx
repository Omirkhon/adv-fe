import { lazy, Suspense, useEffect, useState } from 'react';
import { HashRouter, Link, Navigate, NavLink, Outlet, Route, Routes, useLocation } from 'react-router';
import { useStore } from './Store';
import { canAccess, roles } from './permissions.js';

const Dashboard = lazy(() => import('../features/dashboard/Dashboard'));
const Projects = lazy(() => import('../features/projects/Projects'));
const Account = lazy(() => import('../features/account/Account'));
const Admin = lazy(() => import('../features/admin/Admin'));

const pages = [
  ['/dashboard', 'Обзор территории'],
  ['/projects', 'Защитные проекты', 'projects'],
  ['/account', 'Профиль и настройки'],
  ['/admin', 'Управление доступом', 'admin'],
];

function Layout({ role, setRole }) {
  const { state } = useStore();
  const { pathname, search } = useLocation();
  const [returnTo, setReturnTo] = useState('/dashboard');
  const onDashboard = pathname === '/dashboard' || pathname.startsWith('/dashboard/');
  useEffect(() => {
    if (onDashboard) setReturnTo(pathname + search);
  }, [onDashboard, pathname, search]);

  return <div className={`shell ${state.compact ? 'compact' : ''}`}>
    <header className="site-header">
      <div className="workspace-label">АгроКонтур</div>
      <nav aria-label="Основная навигация">
        {pages.filter(([, , module]) => !module || canAccess(role, module)).map(([path, title]) =>
          <NavLink key={path} to={path === '/dashboard' ? returnTo : path}
            className={path === '/dashboard' && onDashboard ? 'active' : undefined}>{title}</NavLink>
        )}
      </nav>
    </header>
    <div className="workspace">
      <header className="topbar">
        <span>Агроландшафтная лаборатория</span>
        <label>Демонстрационная роль <select value={role} onChange={event => setRole(event.target.value)}>
          {Object.entries(roles).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select></label>
      </header>
      <main>
        <Suspense fallback={<p role="status">Загрузка раздела…</p>}><Outlet/></Suspense>
        <footer>АгроКонтур · Assignment 3</footer>
      </main>
    </div>
  </div>;
}

export function RequireRole({ role, module }) {
  return canAccess(role, module) ? <Outlet/> : <section className="panel">
    <h1>Доступ запрещён</h1>
    <p>Роль {roles[role]} не имеет доступа к этому разделу.</p>
    <Link to="/dashboard">Перейти к обзору</Link>
  </section>;
}

export default function App() {
  const [role, setRole] = useState(() => {
    const saved = sessionStorage.getItem('agro-demo-role');
    return Object.hasOwn(roles, saved) ? saved : 'user';
  });
  function changeRole(value) {
    sessionStorage.setItem('agro-demo-role', value);
    setRole(value);
  }
  return <HashRouter><AppRoutes role={role} changeRole={changeRole}/></HashRouter>;
}

export function AppRoutes({ role, changeRole }) {
  return <Routes>
    <Route element={<Layout role={role} setRole={changeRole}/>}>
      <Route index element={<Navigate replace to="/dashboard"/>}/>
      <Route path="dashboard">
        <Route index element={<Dashboard/>}/>
        <Route path="fields/:fieldId" element={<Dashboard/>}/>
      </Route>
      <Route element={<RequireRole role={role} module="projects"/>}>
        <Route path="projects" element={<Projects/>}/>
      </Route>
      <Route path="account" element={<Account/>}/>
      <Route element={<RequireRole role={role} module="admin"/>}>
        <Route path="admin" element={<Admin/>}/>
      </Route>
      <Route path="*" element={<section className="panel"><h1>Страница не найдена</h1><Link to="/dashboard">Перейти к обзору</Link></section>}/>
    </Route>
  </Routes>;
}

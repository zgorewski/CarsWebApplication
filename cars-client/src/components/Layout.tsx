import { Outlet } from 'react-router-dom';
import { AuthWatcher } from './AuthWatcher';
import { NavBar } from './NavBar';

export function Layout() {
  return (
    <>
      <AuthWatcher />
      <NavBar />
      <main className="container">
        <Outlet />
      </main>
    </>
  );
}

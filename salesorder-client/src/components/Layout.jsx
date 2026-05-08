import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

export default function Layout() {
  return (
    <div className="flex min-h-screen bg-gray-50" id="app-layout">
      <Sidebar />
      <main className="flex-1 ml-[260px] min-h-screen bg-gray-50" id="main-content">
        <Outlet />
      </main>
    </div>
  );
}

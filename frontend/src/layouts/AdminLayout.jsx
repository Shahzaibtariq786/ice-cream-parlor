import { Outlet } from "react-router-dom";
import Sidebar from "../components/layout/Sidebar";

function AdminLayout() {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white px-5 py-4">
        <div className="mx-auto max-w-7xl font-bold text-pink-700">Sweet Scoops Admin</div>
      </header>
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-6 md:flex-row">
        <Sidebar />
        <main className="min-w-0 flex-1"><Outlet /></main>
      </div>
    </div>
  );
}

export default AdminLayout;

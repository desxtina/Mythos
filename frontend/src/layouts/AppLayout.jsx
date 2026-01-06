import { NavLink, Outlet } from "react-router-dom";

export default function AppLayout() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-800">
        <div className="mx-auto max-w-5xl px-4 py-4 flex items-center justify-between">
          <NavLink to="/" className="font-semibold tracking-wide">
            Mythos
          </NavLink>
          <nav className="flex gap-4 text-sm">
            <NavLink
              to="/mythologies"
              className={({ isActive }) =>
                isActive ? "text-white" : "text-zinc-400 hover:text-zinc-200"
              }
            >
              Mythologies
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}

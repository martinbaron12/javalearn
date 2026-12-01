import {
  createFileRoute,
  Link,
  Outlet,
  redirect,
} from "@tanstack/react-router";
import { useCurrentUser } from "../hooks/useBanking";

export const Route = createFileRoute("/_auth")({
  beforeLoad: () => {
    const token = localStorage.getItem("token");

    if (!token) {
      throw redirect({
        to: "/",
      });
    }
  },
  component: AuthLayout,
});

const NAV = [
  { to: "/dashboard", label: "Prehľad" },
  { to: "/accounts", label: "Účty" },
  { to: "/payments", label: "Platby" },
  { to: "/standing-orders", label: "Trvalé príkazy" },
] as const;

function AuthLayout() {
  const { user } = useCurrentUser();

  return (
    <div className="min-h-screen bg-slate-900 font-sans text-slate-100 flex flex-col">
      <header className="bg-slate-950/80 backdrop-blur-md border-b border-slate-800 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6 min-w-0">
            <Link to="/dashboard" className="flex items-center gap-3 shrink-0">
              <div className="w-10 h-10 bg-blue-600 text-white rounded-xl flex items-center justify-center font-bold shadow-lg shadow-blue-500/20">
                JL
              </div>
              <span className="font-bold text-lg tracking-tight text-white hidden md:inline">
                JavaLearn <span className="text-blue-500">Banking</span>
              </span>
            </Link>

            <nav className="flex items-center gap-1">
              {NAV.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="px-3 py-2 rounded-xl text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800/70 transition"
                  activeProps={{ className: "!text-white bg-slate-800" }}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <span className="text-sm text-slate-400 hidden sm:inline">
              <strong className="text-slate-200">
                {user?.username ?? "…"}
              </strong>
            </span>
            <Link
              to="/logout"
              className="py-2 px-4 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium rounded-xl transition border border-slate-700"
            >
              Odhlásiť sa
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-8">
        <Outlet />
      </main>
    </div>
  );
}

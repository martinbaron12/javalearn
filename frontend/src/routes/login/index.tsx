import {
  createFileRoute,
  useNavigate,
  Link,
  redirect,
} from "@tanstack/react-router";
import { useState } from "react";
import { login } from "../../api/generated";

export const Route = createFileRoute("/login/")({
  beforeLoad: () => {
    const token = localStorage.getItem("token");
    if (token) {
      throw redirect({ to: "/dashboard" });
    }
  },
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await login(form);
      const data = response.data ?? response;

      if (!data) {
        throw new Error("Prihlásenie zlyhalo. Skontroluj údaje.");
      }

      localStorage.setItem("token", data.jwtToken ?? "");
      navigate({ to: "/dashboard" });
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-blue-900 font-sans text-slate-100 relative">
      {/* Svetelný efekt v pozadí */}
      <div className="absolute w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 p-8 sm:p-10 bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl max-w-md w-full mx-4 border border-blue-100 text-slate-800">
        {/* Bankové logo / Ikona */}
        <div className="flex justify-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 text-white rounded-2xl shadow-lg shadow-blue-500/30 text-2xl font-black tracking-wider">
            JL
          </div>
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-center mb-2">
          Prihlásenie do <span className="text-blue-600">JavaLearn</span>
        </h1>
        <p className="text-slate-500 mb-8 text-sm text-center">
          Zadajte svoje prihlasovacie údaje pre prístup do systému.
        </p>

        {/* Chybová hláška */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
              Emailová adresa
            </label>
            <input
              type="email"
              placeholder="meno@example.sk"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition text-sm bg-slate-50/50"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
              Heslo
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition text-sm bg-slate-50/50"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="mt-2 w-full py-3 px-5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition-all duration-200 text-center shadow-md shadow-blue-600/25 active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            {/* Zmena textu počas načítavania */}
            {isLoading ? "Overujem údaje..." : "Prihlásiť sa"}
          </button>
        </form>

        {/* Späť na domovskú stránku / Registrácia */}
        <div className="mt-8 pt-6 border-t border-slate-100 text-center text-sm text-slate-500">
          Ešte nemáte účet?{" "}
          <Link
            to="/register"
            className="text-blue-600 font-semibold hover:underline"
          >
            Zriadiť účet
          </Link>
        </div>
      </div>
    </div>
  );
}

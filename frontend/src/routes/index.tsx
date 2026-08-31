import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-blue-900 font-sans text-slate-100 relative">
      {/* Svetelný efekt v pozadí */}
      <div className="absolute w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 p-8 sm:p-10 bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl text-center max-w-md w-full mx-4 border border-blue-100 text-slate-800">
        {/* Bankové logo / Ikona */}
        <div className="flex justify-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 text-white rounded-2xl shadow-lg shadow-blue-500/30 text-2xl font-black tracking-wider">
            JL
          </div>
        </div>

        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-2">
          JavaLearn <span className="text-blue-600">Banking</span>
        </h1>

        <p className="text-slate-500 mb-8 text-sm leading-relaxed">
          Vitajte v bezpečne spravovanom klientskom prostredí. Pokračujte
          výberom jednej z možností nižšie.
        </p>

        <div className="flex flex-col gap-3 justify-center">
          <Link
            to="/login"
            className="flex-1 py-3 px-5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition-all duration-200 text-center shadow-md shadow-blue-600/25 active:scale-95"
          >
            Prihlásiť sa
          </Link>
          <Link
            to="/register"
            className="flex-1 py-3 px-5 bg-slate-100 hover:bg-slate-200 text-blue-900 font-medium rounded-xl transition-all duration-200 text-center border border-slate-200 active:scale-95"
          >
            Zriadiť účet
          </Link>
        </div>

        {/* Bezpečnostný pätkový text */}
        <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-center gap-2 text-xs text-slate-400">
          <svg
            className="w-4 h-4 text-emerald-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
            />
          </svg>
          <span>Zabezpečené šifrované pripojenie</span>
        </div>
      </div>
    </div>
  );
}

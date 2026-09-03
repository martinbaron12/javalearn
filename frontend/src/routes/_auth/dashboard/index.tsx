import { createFileRoute, Link } from "@tanstack/react-router";
import {
  useGetAccountsByOwnerId,
  useGetProfile,
  useCreateAccount,
  useDeleteAccountById,
} from "../../../api/generated/api";
import { useQueryClient } from "@tanstack/react-query";

export const Route = createFileRoute("/_auth/dashboard/")({
  component: RouteComponent,
});

function RouteComponent() {
  const queryClient = useQueryClient();

  // 1. Získame profil prihláseného používateľa
  const { data: profileResponse, isLoading: isProfileLoading } =
    useGetProfile();
  const profile = profileResponse?.data;
  const ownerId = profile?.id ?? 0;

  // 2. Získame účty používateľa
  const { data: accountsResponse, isLoading: isAccountsLoading } =
    useGetAccountsByOwnerId(ownerId, {
      query: { enabled: !!ownerId, queryKey: ["accounts"] },
    });

  const accounts = accountsResponse?.data ?? [];
  const primaryAccount = accounts.length > 0 ? accounts[0] : null;

  // 3. Mutácia pre vytvorenie účtu
  const { mutate: createAccount, isPending: isCreating } = useCreateAccount({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["accounts"] });
      },
    },
  });

  // 4. Mutácia pre vymazanie účtu
  const { mutate: deleteAccount, isPending: isDeleting } = useDeleteAccountById(
    {
      mutation: {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["accounts"] });
        },
      },
    },
  );

  const handleCreateAccount = () => {
    if (!ownerId) return;

    createAccount({
      data: {
        ownerId: ownerId,
        balance: 0.0,
      },
    });
  };

  const handleDeleteAccount = () => {
    if (!primaryAccount?.id) return;
    deleteAccount({ id: primaryAccount.id });
  };

  const recentTransactions = [
    {
      id: 1,
      merchant: "Coffee Shop Bratislava",
      date: "Dnes, 14:20",
      amount: "-4,50 €",
      type: "expense",
    },
    {
      id: 2,
      merchant: "Výplata JavaLearn s.r.o.",
      date: "Včera, 09:00",
      amount: "+2 400,00 €",
      type: "income",
    },
  ];

  if (isProfileLoading || isAccountsLoading) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">
        <p className="text-blue-500 animate-pulse font-medium">
          Načítavam dáta z banky...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 font-sans text-slate-100 flex flex-col">
      <header className="bg-slate-950/80 backdrop-blur-md border-b border-slate-800 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 text-white rounded-xl flex items-center justify-center font-bold shadow-lg shadow-blue-500/20">
              JL
            </div>
            <span className="font-bold text-lg tracking-tight text-white">
              JavaLearn <span className="text-blue-500">Banking</span>
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-400 hidden sm:inline">
              Vitajte,{" "}
              <strong className="text-slate-200">
                {profile?.username ?? "Používateľ"}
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

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-8 flex flex-col gap-8">
        {/* Account Balance Card */}
        <div className="relative overflow-hidden bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 p-8 rounded-3xl shadow-2xl border border-blue-500/30">
          <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <p className="text-blue-100 text-sm font-medium uppercase tracking-wider">
                  {primaryAccount
                    ? `Zostatok na účte #${primaryAccount.id}`
                    : "Žiadny aktívny účet"}
                </p>
                {/* Tlačidlo na vymazanie účtu (zobrazené len ak účet existuje) */}
                {primaryAccount && (
                  <button
                    onClick={handleDeleteAccount}
                    disabled={isDeleting}
                    className="text-xs bg-red-500/20 hover:bg-red-500/30 text-red-200 border border-red-500/30 px-2.5 py-1 rounded-lg transition disabled:opacity-50"
                    title="Vymazať účet"
                  >
                    {isDeleting ? "Mažem..." : "🗑️ Vymazať"}
                  </button>
                )}
              </div>

              <h2 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
                {primaryAccount && `${primaryAccount.balance?.toFixed(2)} €`}
              </h2>
              <p className="text-blue-200 text-xs mt-2 font-mono">
                {primaryAccount
                  ? `Vlastník ID: ${primaryAccount.ownerId}`
                  : "Založte si svoj prvý bankový účet jedným klikom."}
              </p>
            </div>

            <div className="flex flex-wrap gap-3 w-full sm:w-auto">
              {primaryAccount ? (
                <>
                  <button className="flex-1 sm:flex-none py-3 px-6 bg-white text-blue-900 font-semibold rounded-2xl shadow-lg hover:bg-blue-50 transition text-sm">
                    + Vložiť peniaze
                  </button>
                  <button className="flex-1 sm:flex-none py-3 px-6 bg-blue-800/60 hover:bg-blue-800 text-white font-semibold rounded-2xl backdrop-blur-md transition text-sm border border-blue-400/30">
                    Odoslať platbu
                  </button>
                </>
              ) : (
                <button
                  onClick={handleCreateAccount}
                  disabled={isCreating}
                  className="w-full sm:w-auto py-3 px-6 bg-white text-blue-900 font-semibold rounded-2xl shadow-lg hover:bg-blue-50 transition text-sm disabled:opacity-50"
                >
                  {isCreating ? "Vytváram..." : "+ Vytvoriť účet"}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Transactions Section */}
        <div className="bg-slate-950/50 backdrop-blur-xl border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-white tracking-tight">
              Posledné transakcie
            </h3>
            <span className="text-xs text-blue-400 font-medium cursor-pointer hover:underline">
              Zobraziť všetky
            </span>
          </div>

          <div className="flex flex-col gap-3">
            {recentTransactions.map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between p-4 bg-slate-900/80 hover:bg-slate-900 rounded-2xl border border-slate-800/60 transition"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg ${
                      tx.type === "income"
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                        : "bg-slate-800 text-slate-400 border border-slate-700"
                    }`}
                  >
                    {tx.type === "income" ? "↓" : "↑"}
                  </div>
                  <div>
                    <h4 className="text-slate-200 font-semibold text-sm sm:text-base">
                      {tx.merchant}
                    </h4>
                    <p className="text-slate-400 text-xs">{tx.date}</p>
                  </div>
                </div>

                <div
                  className={`font-bold text-sm sm:text-base ${
                    tx.type === "income" ? "text-emerald-400" : "text-slate-200"
                  }`}
                >
                  {tx.amount}
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { login } from "../../api/generated";

export const Route = createFileRoute("/login/")({
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      // Predpokladáme, že login(form) vracia objekt, ktorý už obsahuje dáta (napr. token)
      const response = await login(form);
      console.log(response.data, "response from login API");

      // Ak funkcia vracia priamo dáta v response.data alebo response:
      // Záleží, aký klient sa generuje (napr. axios-based klient vrací .data)
      const data = response.data ?? response;

      if (!data) {
        throw new Error("Prihlásenie zlyhalo. Skontroluj údaje.");
      }

      // Uloženie tokenu (podľa toho, čo backend posiela, napr. data.token)
      localStorage.setItem("token", data.jwtToken ?? "");
      console.log(
        "Prihlásenie úspešné, token uložený do localStorage:",
        data.jwtToken,
      );

      navigate({ to: "/" });
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  return (
    <div style={{ padding: "20px", maxWidth: "300px" }}>
      <h2>Prihlásenie</h2>
      <form
        onSubmit={handleSubmit}
        style={{ display: "flex", flexDirection: "column", gap: "10px" }}
      >
        <input
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          required
        />
        <input
          type="password"
          placeholder="Heslo"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          required
        />
        <button type="submit">Prihlásiť sa</button>
      </form>
      {error && <p style={{ color: "red" }}>{error}</p>}
    </div>
  );
}

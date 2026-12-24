"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { saveSession } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("http://localhost:8083/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        setError("Usuário ou senha inválidos");
        return;
      }

      const data = await response.json();
      saveSession(data.token, data.username);
      router.replace("/");
    } catch (err) {
      setError("Backend indisponível. Rode o Spring Boot na porta 8083.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto grid min-h-screen w-full max-w-6xl items-center gap-8 px-4 py-10 lg:grid-cols-2">
      <section className="hidden rounded-[32px] bg-black p-10 text-white shadow-[0_30px_80px_rgba(10,10,10,0.35)] lg:block">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-orange-400">Mini ERP</p>
        <h1 className="mt-4 text-4xl font-semibold leading-tight">Operação comercial em um só painel.</h1>
        <p className="mt-4 max-w-md text-zinc-300">
          Clientes, estoque, vendas, compras e financeiro com autenticação no Java.
        </p>
        <div className="mt-10 grid gap-3">
          {["Dashboard em tempo real", "Controle de estoque", "Contas a pagar e receber"].map((item) => (
            <div key={item} className="rounded-2xl border border-blue-400/30 bg-blue-500/10 px-4 py-3 shadow-lg shadow-black/10">
              {item}
            </div>
          ))}
        </div>
      </section>

      <form onSubmit={handleSubmit} className="panel p-8 md:p-10">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-orange-500">Acesso</p>
        <h2 className="mt-2 text-3xl font-semibold">Entrar</h2>
        <p className="mt-2 text-sm text-zinc-600">
          Use <strong>admin</strong> / <strong>admin123</strong>.
        </p>

        <label className="mt-8 block text-sm font-medium" htmlFor="username">Usuário</label>
        <input
          id="username"
          className="field mt-2"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
        />

        <label className="mt-4 block text-sm font-medium" htmlFor="password">Senha</label>
        <input
          id="password"
          type="password"
          className="field mt-2"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />

        {error && <p className="alert mt-4">{error}</p>}

        <button type="submit" disabled={loading} className="btn btn-primary mt-6 w-full disabled:opacity-60">
          {loading ? "Entrando..." : "Entrar no painel"}
        </button>
      </form>
    </main>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { clearSession, getUsername } from "@/lib/api";

const LINKS = [
  { href: "/", label: "Dashboard", hint: "Visão geral" },
  { href: "/clientes", label: "Clientes", hint: "Cadastro" },
  { href: "/fornecedores", label: "Fornecedores", hint: "Cadastro" },
  { href: "/produtos", label: "Produtos", hint: "Catálogo" },
  { href: "/estoque", label: "Estoque", hint: "Movimentação" },
  { href: "/vendas", label: "Vendas", hint: "Pedidos" },
  { href: "/compras", label: "Compras", hint: "Suprimentos" },
  { href: "/financeiro", label: "Financeiro", hint: "Caixa" },
];

export default function AppShell({ title, subtitle, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [username, setUsername] = useState("");

  useEffect(() => {
    setUsername(getUsername() || "");
  }, []);

  function handleLogout() {
    clearSession();
    router.replace("/login");
  }

  return (
    <div className="min-h-screen overflow-x-hidden lg:grid lg:grid-cols-[280px_minmax(0,1fr)]">
      <aside className="m-4 flex flex-col rounded-[28px] bg-black p-4 text-white shadow-[0_24px_60px_rgba(10,10,10,0.35)] lg:sticky lg:top-4 lg:h-[calc(100vh-2rem)] lg:p-5">
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-white/5 p-3 shadow-inner lg:block lg:p-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-orange-400">Mini ERP</p>
            <p className="mt-1 text-lg font-semibold lg:mt-2">Painel operacional</p>
          </div>
          <div className="flex items-center gap-3 lg:mt-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-500 font-bold shadow-lg shadow-orange-500/40">
              {(username || "U").slice(0, 1).toUpperCase()}
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-medium">{username || "usuário"}</p>
              <p className="text-xs text-blue-300">Sessão autenticada</p>
            </div>
          </div>
        </div>

        <nav className="mt-4 flex gap-2 overflow-x-auto pb-1 lg:mt-6 lg:flex-1 lg:flex-col lg:gap-1.5 lg:overflow-y-auto lg:pr-1">
          {LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`shrink-0 rounded-2xl px-3 py-2 transition lg:py-2.5 ${
                  active
                    ? "bg-orange-500 text-white shadow-lg shadow-orange-500/30"
                    : "text-zinc-300 hover:bg-blue-500/20 hover:text-white"
                }`}
              >
                <span className="block text-sm font-semibold">{link.label}</span>
                <span className={`hidden text-xs lg:block ${active ? "text-orange-100" : "text-blue-300/70"}`}>{link.hint}</span>
              </Link>
            );
          })}
        </nav>

        <button type="button" onClick={handleLogout} className="btn mt-4 w-full bg-blue-600 text-white shadow-lg shadow-blue-600/30 lg:mt-6">
          Sair
        </button>
      </aside>

      <main className="min-w-0 px-4 py-6 md:px-8">
        <div className="mb-6">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-600">Módulo</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">{title}</h1>
          {subtitle && <p className="mt-2 max-w-2xl text-zinc-600">{subtitle}</p>}
        </div>
        {children}
      </main>
    </div>
  );
}

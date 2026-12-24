"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AppShell from "@/components/AppShell";
import { apiFetch, money } from "@/lib/api";

export default function DashboardPage() {
  const router = useRouter();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      const response = await apiFetch("/api/dashboard");
      if (response.status === 401) {
        router.replace("/login");
        return;
      }
      if (!response.ok) {
        setError("Não foi possível carregar o dashboard");
        return;
      }
      setData(await response.json());
    }
    load();
  }, [router]);

  const cards = data
    ? [
        ["Clientes", data.customers, "Cadastros ativos"],
        ["Fornecedores", data.suppliers, "Parceiros"],
        ["Produtos", data.products, "Itens no catálogo"],
        ["Vendas", data.sales, "Pedidos confirmados"],
        ["Compras", data.purchases, "Entradas"],
        ["Estoque baixo", data.lowStock, "Abaixo de 5 unidades"],
        ["A receber", money(data.openReceivable), "Títulos em aberto"],
        ["A pagar", money(data.openPayable), "Compromissos"],
      ]
    : [];

  return (
    <AppShell title="Dashboard" subtitle="Acompanhe o pulso da operação em cards com os números principais.">
      {error && <p className="alert mb-4">{error}</p>}
      {!data && !error && <p className="text-zinc-600">Carregando indicadores...</p>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([label, value, hint]) => (
          <div key={label} className="panel panel-hover p-5">
            <p className="text-sm text-zinc-600">{label}</p>
            <p className="mt-3 text-3xl font-semibold tracking-tight">{value}</p>
            <p className="mt-2 text-xs uppercase tracking-wide text-blue-600/70">{hint}</p>
          </div>
        ))}
      </div>
    </AppShell>
  );
}

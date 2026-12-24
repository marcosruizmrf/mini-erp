"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import AppShell from "@/components/AppShell";
import { apiFetch, money } from "@/lib/api";

export default function FinanceiroPage() {
  const router = useRouter();
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("ALL");

  async function load() {
    const response = await apiFetch("/api/finance");
    if (response.status === 401) {
      router.replace("/login");
      return;
    }
    setItems(await response.json());
  }

  useEffect(() => {
    load();
  }, []);

  async function pay(id) {
    const response = await apiFetch(`/api/finance/${id}/pay`, { method: "PUT" });
    if (!response.ok) {
      setError("Não foi possível baixar o lançamento");
      return;
    }
    setError("");
    await load();
  }

  const filtered = useMemo(() => {
    if (filter === "ALL") return items;
    if (filter === "OPEN") return items.filter((item) => item.status === "OPEN");
    if (filter === "PAID") return items.filter((item) => item.status === "PAID");
    return items.filter((item) => item.type === filter);
  }, [items, filter]);

  return (
    <AppShell title="Financeiro" subtitle="Acompanhe títulos em aberto e baixe pagamentos e recebimentos.">
      {error && <p className="alert mb-4">{error}</p>}
      <div className="mb-4 flex flex-wrap gap-2">
        {[
          ["ALL", "Todos"],
          ["OPEN", "Em aberto"],
          ["PAID", "Pagos"],
          ["RECEIVABLE", "A receber"],
          ["PAYABLE", "A pagar"],
        ].map(([value, label]) => (
          <button
            key={value}
            type="button"
            className={`btn px-4 py-2 text-sm ${filter === value ? "btn-primary" : "btn-ghost"}`}
            onClick={() => setFilter(value)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="panel table-wrap">
        {filtered.length === 0 ? (
          <p className="empty-state">Nenhum lançamento neste filtro.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Tipo</th>
                <th>Descrição</th>
                <th>Valor</th>
                <th>Vencimento</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td className="whitespace-nowrap">{item.type === "RECEIVABLE" ? "A receber" : "A pagar"}</td>
                  <td>{item.description}</td>
                  <td className="font-medium">{money(item.amount)}</td>
                  <td className="whitespace-nowrap">{item.dueDate}</td>
                  <td>
                    <span className={`badge ${item.status === "PAID" ? "badge-paid" : "badge-open"}`}>
                      {item.status === "PAID" ? "Pago" : "Aberto"}
                    </span>
                  </td>
                  <td>
                    {item.status === "OPEN" && (
                      <button type="button" className="btn btn-primary px-3 py-1.5 text-sm" onClick={() => pay(item.id)}>
                        Baixar
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </AppShell>
  );
}

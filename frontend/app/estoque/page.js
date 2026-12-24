"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AppShell from "@/components/AppShell";
import { apiFetch } from "@/lib/api";

export default function EstoquePage() {
  const router = useRouter();
  const [items, setItems] = useState([]);
  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [error, setError] = useState("");

  async function load() {
    const response = await apiFetch("/api/stock");
    if (response.status === 401) {
      router.replace("/login");
      return;
    }
    const data = await response.json();
    setItems(data);
    if (!productId && data[0]) {
      setProductId(String(data[0].id));
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    const response = await apiFetch("/api/stock/adjust", {
      method: "POST",
      body: JSON.stringify({
        productId: Number(productId),
        quantity: Number(quantity),
      }),
    });
    if (!response.ok) {
      setError("Não foi possível ajustar o estoque");
      return;
    }
    setError("");
    await load();
  }

  return (
    <AppShell title="Estoque" subtitle="Ajuste entradas e saídas e acompanhe itens com quantidade baixa.">
      <form onSubmit={handleSubmit} className="panel grid gap-4 p-5 sm:grid-cols-2 xl:grid-cols-[1.4fr_1fr_auto] xl:items-end">
        <label>
          <span className="label">Produto</span>
          <select className="field" value={productId} onChange={(e) => setProductId(e.target.value)}>
            {items.map((item) => (
              <option key={item.id} value={item.id}>{item.name}</option>
            ))}
          </select>
        </label>
        <label>
          <span className="label">Quantidade</span>
          <input className="field" value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="+ entra / - sai" />
        </label>
        <button type="submit" className="btn btn-primary whitespace-nowrap">Ajustar estoque</button>
      </form>
      <p className="mt-3 text-sm text-zinc-600">Use número positivo para entrada e negativo para saída.</p>
      {error && <p className="alert mt-4">{error}</p>}
      <div className="panel table-wrap mt-6">
        {items.length === 0 ? (
          <p className="empty-state">Nenhum produto em estoque.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Produto</th>
                <th>SKU</th>
                <th>Quantidade</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td className="font-medium">{item.name}</td>
                  <td>{item.sku}</td>
                  <td>
                    <span className={`badge ${item.stock < 5 ? "badge-low" : "badge-paid"}`}>{item.stock}</span>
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

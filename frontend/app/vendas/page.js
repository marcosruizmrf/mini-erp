"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AppShell from "@/components/AppShell";
import { apiFetch, money } from "@/lib/api";

export default function VendasPage() {
  const router = useRouter();
  const [sales, setSales] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [customerId, setCustomerId] = useState("");
  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [error, setError] = useState("");

  async function load() {
    const [salesRes, customersRes, productsRes] = await Promise.all([
      apiFetch("/api/sales"),
      apiFetch("/api/customers"),
      apiFetch("/api/products"),
    ]);
    if (salesRes.status === 401) {
      router.replace("/login");
      return;
    }
    const salesData = await salesRes.json();
    const customersData = await customersRes.json();
    const productsData = await productsRes.json();
    setSales(salesData);
    setCustomers(customersData);
    setProducts(productsData);
    if (!customerId && customersData[0]) setCustomerId(String(customersData[0].id));
    if (!productId && productsData[0]) setProductId(String(productsData[0].id));
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    const response = await apiFetch("/api/sales", {
      method: "POST",
      body: JSON.stringify({
        customerId: Number(customerId),
        items: [{ productId: Number(productId), quantity: Number(quantity) }],
      }),
    });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      setError(data.message || "Não foi possível registrar a venda");
      return;
    }
    setError("");
    await load();
  }

  return (
    <AppShell title="Vendas" subtitle="Registre um pedido, baixe o estoque e gere a conta a receber.">
      <form onSubmit={handleSubmit} className="panel grid gap-4 p-5 sm:grid-cols-2 xl:grid-cols-[1.3fr_1.3fr_140px_auto] xl:items-end">
        <label>
          <span className="label">Cliente</span>
          <select className="field" value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
            {customers.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
        <label>
          <span className="label">Produto</span>
          <select className="field" value={productId} onChange={(e) => setProductId(e.target.value)}>
            {products.map((item) => <option key={item.id} value={item.id}>{item.name} ({item.stock})</option>)}
          </select>
        </label>
        <label>
          <span className="label">Quantidade</span>
          <input className="field" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
        </label>
        <button type="submit" className="btn btn-primary whitespace-nowrap">Registrar venda</button>
      </form>
      {error && <p className="alert mt-4">{error}</p>}
      <div className="panel table-wrap mt-6">
        {sales.length === 0 ? (
          <p className="empty-state">Nenhuma venda registrada ainda.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Venda</th>
                <th>Cliente</th>
                <th>Itens</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {sales.map((sale) => (
                <tr key={sale.id}>
                  <td className="font-medium">#{sale.id}</td>
                  <td>{sale.customer?.name}</td>
                  <td>{sale.items?.map((item) => `${item.product?.name} x${item.quantity}`).join(", ")}</td>
                  <td>{money(sale.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </AppShell>
  );
}

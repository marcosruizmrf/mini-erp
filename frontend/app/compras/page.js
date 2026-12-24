"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AppShell from "@/components/AppShell";
import { apiFetch, money } from "@/lib/api";

export default function ComprasPage() {
  const router = useRouter();
  const [purchases, setPurchases] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [supplierId, setSupplierId] = useState("");
  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [error, setError] = useState("");

  async function load() {
    const [purchasesRes, suppliersRes, productsRes] = await Promise.all([
      apiFetch("/api/purchases"),
      apiFetch("/api/suppliers"),
      apiFetch("/api/products"),
    ]);
    if (purchasesRes.status === 401) {
      router.replace("/login");
      return;
    }
    const purchasesData = await purchasesRes.json();
    const suppliersData = await suppliersRes.json();
    const productsData = await productsRes.json();
    setPurchases(purchasesData);
    setSuppliers(suppliersData);
    setProducts(productsData);
    if (!supplierId && suppliersData[0]) setSupplierId(String(suppliersData[0].id));
    if (!productId && productsData[0]) setProductId(String(productsData[0].id));
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    const response = await apiFetch("/api/purchases", {
      method: "POST",
      body: JSON.stringify({
        supplierId: Number(supplierId),
        items: [{ productId: Number(productId), quantity: Number(quantity) }],
      }),
    });
    if (!response.ok) {
      setError("Não foi possível registrar a compra");
      return;
    }
    setError("");
    await load();
  }

  return (
    <AppShell title="Compras" subtitle="Registre a entrada de mercadoria e gere a conta a pagar.">
      <form onSubmit={handleSubmit} className="panel grid gap-4 p-5 sm:grid-cols-2 xl:grid-cols-[1.3fr_1.3fr_140px_auto] xl:items-end">
        <label>
          <span className="label">Fornecedor</span>
          <select className="field" value={supplierId} onChange={(e) => setSupplierId(e.target.value)}>
            {suppliers.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
        <label>
          <span className="label">Produto</span>
          <select className="field" value={productId} onChange={(e) => setProductId(e.target.value)}>
            {products.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
        <label>
          <span className="label">Quantidade</span>
          <input className="field" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
        </label>
        <button type="submit" className="btn btn-primary whitespace-nowrap">Registrar compra</button>
      </form>
      {error && <p className="alert mt-4">{error}</p>}
      <div className="panel table-wrap mt-6">
        {purchases.length === 0 ? (
          <p className="empty-state">Nenhuma compra registrada ainda.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Compra</th>
                <th>Fornecedor</th>
                <th>Itens</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {purchases.map((purchase) => (
                <tr key={purchase.id}>
                  <td className="font-medium">#{purchase.id}</td>
                  <td>{purchase.supplier?.name}</td>
                  <td>{purchase.items?.map((item) => `${item.product?.name} x${item.quantity}`).join(", ")}</td>
                  <td>{money(purchase.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </AppShell>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import AppShell from "@/components/AppShell";
import { apiFetch, money } from "@/lib/api";

const EMPTY = { name: "", sku: "", price: "", cost: "", stock: "0" };

export default function ProdutosPage() {
  const router = useRouter();
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  async function load() {
    const response = await apiFetch("/api/products");
    if (response.status === 401) {
      router.replace("/login");
      return;
    }
    setItems(await response.json());
  }

  useEffect(() => {
    load();
  }, []);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const payload = {
      ...form,
      price: Number(form.price),
      cost: Number(form.cost),
      stock: Number(form.stock),
    };
    const response = await apiFetch(editingId ? `/api/products/${editingId}` : "/api/products", {
      method: editingId ? "PUT" : "POST",
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      setError("Não foi possível salvar o produto");
      return;
    }
    setForm(EMPTY);
    setEditingId(null);
    setError("");
    await load();
  }

  async function handleDelete(id) {
    const response = await apiFetch(`/api/products/${id}`, { method: "DELETE" });
    if (!response.ok) {
      setError("Não foi possível apagar o produto");
      return;
    }
    await load();
  }

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return items;
    return items.filter((item) =>
      [item.name, item.sku].filter(Boolean).some((value) => String(value).toLowerCase().includes(term))
    );
  }, [items, query]);

  return (
    <AppShell title="Produtos" subtitle="Catálogo com preço, custo e quantidade inicial de estoque.">
      <form onSubmit={handleSubmit} className="panel grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
        <label>
          <span className="label">Nome</span>
          <input className="field" placeholder="Nome do produto" value={form.name} onChange={(e) => updateField("name", e.target.value)} />
        </label>
        <label>
          <span className="label">SKU</span>
          <input className="field" placeholder="CAD-001" value={form.sku} onChange={(e) => updateField("sku", e.target.value)} />
        </label>
        <label>
          <span className="label">Preço</span>
          <input className="field" placeholder="0,00" value={form.price} onChange={(e) => updateField("price", e.target.value)} />
        </label>
        <label>
          <span className="label">Custo</span>
          <input className="field" placeholder="0,00" value={form.cost} onChange={(e) => updateField("cost", e.target.value)} />
        </label>
        <label>
          <span className="label">Estoque</span>
          <input className="field" placeholder="0" value={form.stock} onChange={(e) => updateField("stock", e.target.value)} />
        </label>
        <div className="flex gap-3 sm:col-span-2 lg:col-span-3">
          <button type="submit" className="btn btn-primary">
            {editingId ? "Salvar alterações" : "Cadastrar produto"}
          </button>
          {editingId && (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY);
              }}
            >
              Cancelar
            </button>
          )}
        </div>
      </form>
      {error && <p className="alert mt-4">{error}</p>}
      <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <p className="text-sm text-zinc-600">{filtered.length} produto(s)</p>
        <input
          className="field md:max-w-xs"
          placeholder="Buscar por nome ou SKU"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <div className="panel table-wrap mt-3">
        {filtered.length === 0 ? (
          <p className="empty-state">Nenhum produto encontrado.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Produto</th>
                <th>SKU</th>
                <th>Preço</th>
                <th>Estoque</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td className="font-medium">{item.name}</td>
                  <td>{item.sku}</td>
                  <td>{money(item.price)}</td>
                  <td>
                    <span className={`badge ${item.stock < 5 ? "badge-low" : "badge-paid"}`}>{item.stock}</span>
                  </td>
                  <td className="whitespace-nowrap">
                    <button
                      type="button"
                      className="btn btn-ghost mr-2 px-3 py-1.5 text-sm"
                      onClick={() => {
                        setEditingId(item.id);
                        setForm({
                          name: item.name,
                          sku: item.sku || "",
                          price: String(item.price),
                          cost: String(item.cost),
                          stock: String(item.stock),
                        });
                      }}
                    >
                      Editar
                    </button>
                    <button type="button" className="btn btn-danger px-3 py-1.5 text-sm" onClick={() => handleDelete(item.id)}>Apagar</button>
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

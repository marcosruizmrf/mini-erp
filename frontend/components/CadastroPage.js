"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import AppShell from "@/components/AppShell";
import { apiFetch } from "@/lib/api";

const EMPTY = { name: "", email: "", phone: "", document: "" };

export default function CadastroPage({ title, endpoint, subtitle }) {
  const router = useRouter();
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  async function load() {
    const response = await apiFetch(endpoint);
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
    const response = await apiFetch(editingId ? `${endpoint}/${editingId}` : endpoint, {
      method: editingId ? "PUT" : "POST",
      body: JSON.stringify(form),
    });

    if (!response.ok) {
      setError("Não foi possível salvar o cadastro");
      return;
    }

    setForm(EMPTY);
    setEditingId(null);
    setError("");
    await load();
  }

  function startEdit(item) {
    setEditingId(item.id);
    setForm({
      name: item.name || "",
      email: item.email || "",
      phone: item.phone || "",
      document: item.document || "",
    });
  }

  async function handleDelete(id) {
    const response = await apiFetch(`${endpoint}/${id}`, { method: "DELETE" });
    if (!response.ok) {
      setError("Não foi possível apagar. O registro pode estar em uso.");
      return;
    }
    await load();
  }

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return items;
    return items.filter((item) =>
      [item.name, item.email, item.phone, item.document]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term))
    );
  }, [items, query]);

  return (
    <AppShell title={title} subtitle={subtitle}>
      <form onSubmit={handleSubmit} className="panel grid gap-4 p-5 md:grid-cols-2">
        <label>
          <span className="label">Nome</span>
          <input className="field" placeholder="Nome completo" value={form.name} onChange={(e) => updateField("name", e.target.value)} />
        </label>
        <label>
          <span className="label">E-mail</span>
          <input className="field" placeholder="contato@email.com" value={form.email} onChange={(e) => updateField("email", e.target.value)} />
        </label>
        <label>
          <span className="label">Telefone</span>
          <input className="field" placeholder="11999990000" value={form.phone} onChange={(e) => updateField("phone", e.target.value)} />
        </label>
        <label>
          <span className="label">Documento</span>
          <input className="field" placeholder="CPF ou CNPJ" value={form.document} onChange={(e) => updateField("document", e.target.value)} />
        </label>
        <div className="flex gap-3 md:col-span-2">
          <button type="submit" className="btn btn-primary">
            {editingId ? "Salvar alterações" : "Cadastrar"}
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
        <p className="text-sm text-zinc-600">{filtered.length} registro(s)</p>
        <input
          className="field md:max-w-xs"
          placeholder="Buscar por nome, e-mail ou documento"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="panel table-wrap mt-3">
        {filtered.length === 0 ? (
          <p className="empty-state">Nenhum cadastro encontrado.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Nome</th>
                <th>E-mail</th>
                <th>Telefone</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td className="font-medium">{item.name}</td>
                  <td>{item.email}</td>
                  <td>{item.phone}</td>
                  <td className="whitespace-nowrap">
                    <button type="button" className="btn btn-ghost mr-2 px-3 py-1.5 text-sm" onClick={() => startEdit(item)}>Editar</button>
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

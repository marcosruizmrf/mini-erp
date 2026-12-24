import CadastroPage from "@/components/CadastroPage";

export default function ClientesPage() {
  return <CadastroPage title="Clientes" subtitle="Cadastre e mantenha a base de clientes da operação." endpoint="/api/customers" />;
}

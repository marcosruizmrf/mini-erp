# Mini ERP

Projeto de estudo com a mesma base do todo:

- **Frontend:** Next.js em `http://localhost:3001`
- **Backend:** Spring Boot em `http://localhost:8083`
- **Autenticação:** login e senha no Java, com JWT
- **Banco:** H2 em memória

## Login

- usuário: `admin`
- senha: `admin123`

## Módulos básicos

- Dashboard
- Clientes
- Fornecedores
- Produtos
- Estoque
- Vendas
- Compras
- Financeiro

Venda baixa estoque e gera conta a receber. Compra aumenta estoque e gera conta a pagar.

## Como rodar

```bash
cd backend
mvn spring-boot:run
```

```bash
cd frontend
npm install
npm run dev
```

Abra `http://localhost:3001`.

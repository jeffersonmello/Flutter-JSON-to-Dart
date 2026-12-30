"use strict";

const examples = [
  {
    name: "User",
    title: "Perfil de usuário",
    data: {
      id: 1,
      name: "Ana Silva",
      email: "ana@example.com",
      isActive: true,
      roles: ["admin", "editor"],
      address: {
        city: "Curitiba",
        state: "PR",
        country: "Brasil",
      },
    },
  },
  {
    name: "Product",
    title: "Produto com categorias",
    data: {
      id: 42,
      name: "Smartphone",
      price: 1499.9,
      categories: ["Eletrônicos", "Celulares"],
      specifications: {
        color: "Preto",
        storage: "128 GB",
        ram: "8 GB",
      },
    },
  },
  {
    name: "Order",
    title: "Pedido com itens",
    data: {
      orderId: "ORD-123",
      customer: { id: 2, name: "João Lima", email: "joao@example.com" },
      items: [
        { productId: 1, name: "Teclado", quantity: 1, price: 129.9 },
        { productId: 2, name: "Mouse", quantity: 2, price: 29.9 },
      ],
      total: 189.7,
      status: "PENDING",
      createdAt: "2025-03-20T15:30:00Z",
    },
  },
  {
    name: "Post",
    title: "Lista de publicações",
    data: [
      { id: 1, title: "Olá, Dart!", published: true, views: 42 },
      { id: 2, title: "Meu app Flutter", published: false, views: null },
    ],
  },
];

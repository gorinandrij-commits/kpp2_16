let products = [
  {
    id: 1,
    name: "Ноутбук Dell XPS 13",
    description: "Потужний ультрабук",
    price: 45000,
    category: "electronics",
    inStock: true,
    quantity: 15,
    createdBy: 1,
    createdAt: "2024-01-05T09:00:00Z"
  },
  {
    id: 2,
    name: "iPhone 15",
    description: "Флагман Apple",
    price: 55000,
    category: "electronics",
    inStock: true,
    quantity: 25,
    createdBy: 2,
    createdAt: "2024-01-06T10:30:00Z"
  },
  {
    id: 3,
    name: "Футболка чорна",
    description: "Бавовняна футболка",
    price: 800,
    category: "clothing",
    inStock: true,
    quantity: 50,
    createdBy: 1,
    createdAt: "2024-01-07T11:45:00Z"
  }
];

const productModel = {

  getAll: (filters) => {
    let data = [...products];

    if (filters.category) {
      data = data.filter(p => p.category === filters.category);
    }

    if (filters.inStock) {
      data = data.filter(p => p.inStock === (filters.inStock === 'true'));
    }

    if (filters.search) {
      let term = filters.search.toLowerCase();
      data = data.filter(
        p => p.name.toLowerCase().includes(term) || 
             p.description.toLowerCase().includes(term)
      );
    }

    if (filters.sort === "price_asc") data.sort((a,b)=>a.price-b.price);
    if (filters.sort === "price_desc") data.sort((a,b)=>b.price-a.price);

    const page = parseInt(filters.page) || 1;
    const limit = parseInt(filters.limit) || 10;
    const start = (page - 1) * limit;

    return {
      products: data.slice(start, start + limit),
      total: data.length,
      page,
      totalPages: Math.ceil(data.length / limit)
    };
  },

  findById: id => products.find(p => p.id === parseInt(id)),

  create: (data) => {
    const newId = products.length ? Math.max(...products.map(p=>p.id)) + 1 : 1;

    const newProduct = {
      id: newId,
      ...data,
      createdAt: new Date().toISOString()
    };

    products.push(newProduct);
    return newProduct;
  },

  update: (id, data) => {
    const i = products.findIndex(p=>p.id===parseInt(id));
    if (i === -1) return null;

    products[i] = { ...products[i], ...data };
    return products[i];
  },

  delete: (id) => {
    const i = products.findIndex(p => p.id === parseInt(id));
    if (i === -1) return false;
    products.splice(i,1);
    return true;
  },

  getByUser: (userId) => products.filter(p => p.createdBy === parseInt(userId))
};

module.exports = productModel;

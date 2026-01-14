import React, { useEffect, useState } from 'react';
import { Order, Product } from '../types';
import { getAllOrders, addProductToDb, getStoredProducts, deleteProductFromDb, updateProductInDb } from '../services/db';

const AdminDashboard: React.FC = () => {
  const [activeSection, setActiveSection] = useState<'orders' | 'catalog'>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // Form State
  const [isEditing, setIsEditing] = useState(false);
  const [editProduct, setEditProduct] = useState<Partial<Product>>({
    category: 'paes',
    status: 'available',
    image: 'https://picsum.photos/400/300?random=10'
  });
  const [successMsg, setSuccessMsg] = useState('');

  // Initial Fetch loop
  useEffect(() => {
    if (isAuthenticated) {
      const fetchData = () => {
        setOrders(getAllOrders());
        // Only fetch products if we are not editing to avoid overwriting state, 
        // or rely on manual refresh for products to be safer.
        if (products.length === 0) {
             setProducts(getStoredProducts());
        }
      };
      
      fetchData();
      const interval = setInterval(() => {
          setOrders(getAllOrders());
      }, 5000); // Polling for orders only
      
      return () => clearInterval(interval);
    }
  }, [isAuthenticated]);

  // Refresh products list explicitly
  const refreshProducts = () => {
    setProducts(getStoredProducts());
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'admin') {
      setIsAuthenticated(true);
      setError('');
      // Load data immediately on login
      setTimeout(() => refreshProducts(), 100);
    } else {
      setError('Senha incorreta. Acesso negado.');
    }
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editProduct.name || !editProduct.price || !editProduct.description) {
      alert('Preencha todos os campos obrigatórios');
      return;
    }

    const productData: Product = {
      id: editProduct.id || Date.now().toString(),
      name: editProduct.name,
      description: editProduct.description,
      price: Number(editProduct.price),
      category: editProduct.category as any,
      image: editProduct.image || 'https://picsum.photos/400/300?random=' + Date.now(),
      status: editProduct.status || 'available'
    };

    if (editProduct.id) {
      updateProductInDb(productData);
      setSuccessMsg('Produto atualizado com sucesso!');
    } else {
      addProductToDb(productData);
      setSuccessMsg('Produto adicionado ao catálogo!');
    }

    refreshProducts();
    handleCancelEdit();
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const handleEditClick = (product: Product) => {
    setEditProduct(product);
    setIsEditing(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteClick = (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este produto?')) {
      // 1. Delete from Storage
      deleteProductFromDb(id);
      
      // 2. Update UI immediately by filtering the local state
      // This prevents the need to wait for a re-fetch and feels faster
      setProducts(prevProducts => prevProducts.filter(p => p.id !== id));
      
      setSuccessMsg('Produto removido.');
      setTimeout(() => setSuccessMsg(''), 2000);
    }
  };

  const handleStatusChange = (product: Product, newStatus: 'available' | 'sold_out' | 'preparing') => {
    const updated = { ...product, status: newStatus };
    updateProductInDb(updated);
    
    // Update local state immediately
    setProducts(prevProducts => 
        prevProducts.map(p => p.id === product.id ? updated : p)
    );
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditProduct({
      category: 'paes',
      status: 'available',
      image: 'https://picsum.photos/400/300?random=' + Date.now()
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-gray-100 p-6">
        <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-sm border border-gray-200">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-gray-800 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
              🔒
            </div>
            <h2 className="text-2xl font-bold text-gray-800">Área Restrita</h2>
            <p className="text-gray-500 text-sm mt-1">Apenas para o proprietário</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Senha de Acesso</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-gray-800 focus:border-transparent outline-none transition-all"
                placeholder="Digite a senha..."
              />
            </div>
            
            {error && (
              <div className="text-red-500 text-sm text-center bg-red-50 p-2 rounded">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-gray-800 text-white py-3 rounded-lg font-bold hover:bg-gray-900 transition-colors shadow-lg"
            >
              Entrar
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-gray-50 overflow-hidden">
      {/* Header Admin */}
      <div className="bg-gray-800 p-6 pb-0 text-white shadow-md z-10 flex flex-col gap-4">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold flex items-center gap-2">
              📊 Painel do Proprietário
            </h2>
          </div>
          <button 
            onClick={() => setIsAuthenticated(false)}
            className="text-xs bg-gray-700 hover:bg-gray-600 px-3 py-1 rounded transition-colors"
          >
            Sair
          </button>
        </div>
        
        {/* Navigation Tabs */}
        <div className="flex space-x-6 mt-2">
            <button 
                onClick={() => setActiveSection('orders')}
                className={`pb-3 text-sm font-medium border-b-2 transition-colors ${activeSection === 'orders' ? 'border-amber-400 text-white' : 'border-transparent text-gray-400 hover:text-gray-200'}`}
            >
                📦 Pedidos
            </button>
            <button 
                onClick={() => { setActiveSection('catalog'); setIsEditing(false); refreshProducts(); }}
                className={`pb-3 text-sm font-medium border-b-2 transition-colors ${activeSection === 'catalog' ? 'border-amber-400 text-white' : 'border-transparent text-gray-400 hover:text-gray-200'}`}
            >
                🍞 Gerenciar Catálogo
            </button>
        </div>
      </div>

      <div className="flex-grow overflow-y-auto p-6">
        
        {/* SECTION: ORDERS */}
        {activeSection === 'orders' && (
            <div className="max-w-4xl mx-auto">
                {orders.length === 0 ? (
                <div className="text-center text-gray-500 mt-20">
                    <p className="text-xl">Nenhuma encomenda recebida ainda.</p>
                </div>
                ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {orders.map((order) => (
                    <div key={order.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-4 border-b border-gray-100 pb-2">
                            <div>
                                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Cliente</span>
                                <h3 className="text-lg font-bold text-gray-800">{order.customerName}</h3>
                            </div>
                            <span className="bg-amber-100 text-amber-800 text-xs font-bold px-2 py-1 rounded h-fit">
                                #{order.id}
                            </span>
                        </div>
                        <p className="text-gray-700 bg-gray-50 p-2 rounded text-sm whitespace-pre-line border border-gray-100 mb-3">
                            {order.items}
                        </p>
                        <div className="flex justify-between items-center text-sm text-gray-500">
                             <span>📅 {order.pickupDate}</span>
                             <span className="font-bold text-green-600 text-lg">⏰ {order.pickupTime}</span>
                        </div>
                    </div>
                    ))}
                </div>
                )}
            </div>
        )}

        {/* SECTION: CATALOG MANAGEMENT */}
        {activeSection === 'catalog' && (
            <div className="max-w-4xl mx-auto space-y-8">
                
                {/* Form (Add or Edit) */}
                <div className={`bg-white rounded-xl shadow-sm border ${isEditing ? 'border-amber-300 ring-2 ring-amber-100' : 'border-gray-200'} p-6 transition-all`}>
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-xl font-bold text-gray-800">
                            {isEditing ? '✏️ Editando Produto' : '➕ Adicionar Novo Produto'}
                        </h3>
                        {isEditing && (
                            <button onClick={handleCancelEdit} className="text-sm text-gray-500 hover:text-gray-700 underline">
                                Cancelar Edição
                            </button>
                        )}
                    </div>
                    
                    {successMsg && (
                        <div className="mb-6 bg-green-100 text-green-800 p-3 rounded-lg text-sm font-medium">
                            {successMsg}
                        </div>
                    )}

                    <form onSubmit={handleSaveProduct} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Nome</label>
                                <input 
                                    type="text" required
                                    value={editProduct.name || ''}
                                    onChange={e => setEditProduct({...editProduct, name: e.target.value})}
                                    className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Preço (R$)</label>
                                <input 
                                    type="number" step="0.01" required
                                    value={editProduct.price || ''}
                                    onChange={e => setEditProduct({...editProduct, price: parseFloat(e.target.value)})}
                                    className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-500 outline-none"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Categoria</label>
                                <select 
                                    value={editProduct.category}
                                    onChange={e => setEditProduct({...editProduct, category: e.target.value as any})}
                                    className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white"
                                >
                                    <option value="paes">Pães</option>
                                    <option value="bolos">Bolos</option>
                                    <option value="salgados">Salgados</option>
                                    <option value="doces">Doces</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Status Inicial</label>
                                <select 
                                    value={editProduct.status}
                                    onChange={e => setEditProduct({...editProduct, status: e.target.value as any})}
                                    className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white"
                                >
                                    <option value="available">✅ Disponível</option>
                                    <option value="preparing">🔥 Em Preparação</option>
                                    <option value="sold_out">❌ Esgotado</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Descrição</label>
                            <textarea 
                                required rows={2}
                                value={editProduct.description || ''}
                                onChange={e => setEditProduct({...editProduct, description: e.target.value})}
                                className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-500 outline-none resize-none"
                            />
                        </div>
                        
                        <div>
                             <label className="block text-xs font-bold text-gray-500 uppercase mb-1">URL da Imagem</label>
                             <input 
                                type="text"
                                value={editProduct.image || ''}
                                onChange={e => setEditProduct({...editProduct, image: e.target.value})}
                                className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-amber-500 outline-none text-xs"
                            />
                        </div>

                        <button 
                            type="submit"
                            className={`w-full text-white font-bold py-3 rounded-lg shadow-md transition-colors ${isEditing ? 'bg-amber-600 hover:bg-amber-700' : 'bg-gray-800 hover:bg-gray-900'}`}
                        >
                            {isEditing ? '💾 Salvar Alterações' : '➕ Cadastrar Produto'}
                        </button>
                    </form>
                </div>

                {/* Products List */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="p-4 bg-gray-50 border-b border-gray-200">
                        <h3 className="font-bold text-gray-700">Itens no Catálogo ({products.length})</h3>
                    </div>
                    <div className="divide-y divide-gray-100">
                        {products.map(product => (
                            <div key={product.id} className="p-4 flex flex-col md:flex-row items-center gap-4 hover:bg-gray-50 transition-colors">
                                <img src={product.image} alt={product.name} className="w-16 h-16 rounded-lg object-cover bg-gray-200" />
                                
                                <div className="flex-grow text-center md:text-left">
                                    <h4 className="font-bold text-gray-800">{product.name}</h4>
                                    <p className="text-xs text-gray-500">{product.category} • R$ {product.price.toFixed(2)}</p>
                                </div>

                                <div className="flex flex-col sm:flex-row items-center gap-2">
                                    {/* Status Switcher */}
                                    <select 
                                        value={product.status}
                                        onChange={(e) => handleStatusChange(product, e.target.value as any)}
                                        className={`text-xs font-bold py-1 px-2 rounded border cursor-pointer outline-none ${
                                            product.status === 'available' ? 'bg-green-100 text-green-800 border-green-200' :
                                            product.status === 'preparing' ? 'bg-yellow-100 text-yellow-800 border-yellow-200' :
                                            'bg-red-100 text-red-800 border-red-200'
                                        }`}
                                    >
                                        <option value="available">Disponível</option>
                                        <option value="preparing">Preparando</option>
                                        <option value="sold_out">Esgotado</option>
                                    </select>

                                    <button 
                                        onClick={() => handleEditClick(product)}
                                        className="text-gray-500 hover:text-amber-600 p-2"
                                        title="Editar"
                                    >
                                        ✏️
                                    </button>
                                    <button 
                                        onClick={() => handleDeleteClick(product.id)}
                                        className="text-gray-500 hover:text-red-600 p-2"
                                        title="Excluir"
                                    >
                                        🗑️
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        )}

      </div>
    </div>
  );
};

export default AdminDashboard;
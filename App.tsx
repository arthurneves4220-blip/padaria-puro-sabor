import React, { useState, useEffect } from 'react';
import ProductCard from './components/ProductCard';
import ChatInterface from './components/ChatInterface';
import AdminDashboard from './components/AdminDashboard';
import WelcomeScreen from './components/WelcomeScreen';
import { PRODUCTS as INITIAL_PRODUCTS } from './constants';
import { initializeChat } from './services/geminiService';
import { initializeProducts, getStoredProducts } from './services/db';
import { Product } from './types';

const App: React.FC = () => {
  const [showWelcome, setShowWelcome] = useState(true);
  const [activeTab, setActiveTab] = useState<'catalog' | 'chat' | 'admin'>('catalog');
  const [selectedCategory, setSelectedCategory] = useState<string>('todos');
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    // Inicializa a sessão da IA
    initializeChat();
    
    // Inicializa o banco de produtos com os itens padrão, se vazio
    initializeProducts(INITIAL_PRODUCTS);
    
    // Carrega produtos
    setProducts(getStoredProducts());
  }, []);

  // Recarrega produtos sempre que a aba muda (caso o admin tenha adicionado algo)
  useEffect(() => {
    if (activeTab === 'catalog') {
        setProducts(getStoredProducts());
    }
  }, [activeTab]);

  const categories = ['todos', 'paes', 'bolos', 'salgados', 'doces'];

  const filteredProducts = selectedCategory === 'todos' 
    ? products 
    : products.filter(p => p.category === selectedCategory);

  if (showWelcome) {
    return <WelcomeScreen onStart={() => setShowWelcome(false)} />;
  }

  return (
    <div className="flex flex-col h-full max-w-lg mx-auto md:max-w-none md:flex-row bg-gray-50">
      
      {/* Sidebar/Navigation (Desktop) */}
      <nav className="hidden md:flex flex-col w-64 bg-white border-r border-amber-100 p-6 shadow-sm z-20">
        <h1 className="text-3xl font-bold text-amber-600 mb-8 flex items-center gap-2">
          <span>🥐</span> Puro Sabor
        </h1>
        <div className="space-y-4">
          <button 
            onClick={() => setActiveTab('catalog')}
            className={`w-full text-left px-4 py-3 rounded-xl font-medium transition-all ${activeTab === 'catalog' ? 'bg-amber-100 text-amber-700 shadow-sm' : 'text-gray-500 hover:bg-gray-50'}`}
          >
            📖 Catálogo
          </button>
          <button 
            onClick={() => setActiveTab('chat')}
            className={`w-full text-left px-4 py-3 rounded-xl font-medium transition-all ${activeTab === 'chat' ? 'bg-amber-100 text-amber-700 shadow-sm' : 'text-gray-500 hover:bg-gray-50'}`}
          >
            🤖 Fazer Pedido
          </button>
          
          <div className="pt-4 border-t border-gray-100 mt-4">
             <button 
              onClick={() => setActiveTab('admin')}
              className={`w-full text-left px-4 py-3 rounded-xl font-medium transition-all flex items-center gap-2 ${activeTab === 'admin' ? 'bg-gray-800 text-white shadow-md' : 'text-gray-500 hover:bg-gray-100'}`}
            >
              <span>🔐</span> Área Restrita
            </button>
          </div>
        </div>
        <div className="mt-auto">
          <div className="p-4 bg-amber-50 rounded-xl border border-amber-100">
            <p className="text-xs text-amber-800 italic text-center">"O melhor pão da cidade, fresquinho para você!"</p>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-grow flex flex-col h-full overflow-hidden relative">
        
        {/* Mobile Header */}
        <header className="md:hidden bg-white p-4 shadow-sm flex justify-between items-center z-20 sticky top-0">
          <h1 className="text-xl font-bold text-amber-600 flex items-center gap-2">
            <span>🥐</span> Puro Sabor
          </h1>
          <div className="flex gap-2 items-center">
            {/* Botão Admin no Mobile */}
            <button 
              onClick={() => setActiveTab('admin')}
              className={`p-2 rounded-full transition-colors ${activeTab === 'admin' ? 'bg-gray-800 text-white' : 'text-gray-400 hover:text-gray-600'}`}
              title="Área do Dono"
            >
              🔐
            </button>
            <button 
              onClick={() => setActiveTab(activeTab === 'chat' ? 'catalog' : 'chat')}
              className="text-sm bg-amber-500 text-white px-4 py-2 rounded-full shadow-sm font-medium"
            >
              {activeTab === 'chat' ? 'Ver Catálogo' : 'Falar com Mia'}
            </button>
          </div>
        </header>

        {/* Views */}
        <div className="flex-grow overflow-hidden relative">
          
          {/* Admin View */}
          {activeTab === 'admin' && (
             <div className="absolute inset-0 z-30 bg-white flex flex-col">
                <AdminDashboard />
                <button 
                  onClick={() => setActiveTab('catalog')}
                  className="md:hidden absolute top-4 right-4 bg-gray-200 text-gray-600 p-2 rounded-full hover:bg-gray-300 z-50"
                  style={{ marginTop: '0.5rem', marginRight: '0.5rem' }}
                >
                  ✕
                </button>
             </div>
          )}

          {/* Catalog View */}
          <div className={`absolute inset-0 flex flex-col transition-opacity duration-300 ${activeTab === 'catalog' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}>
            {/* Category Filter */}
            <div className="p-4 md:p-6 overflow-x-auto no-scrollbar bg-amber-50/50 border-b border-amber-100">
              <div className="flex space-x-2">
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-2 rounded-full whitespace-nowrap text-sm font-medium capitalize transition-colors ${
                      selectedCategory === cat 
                        ? 'bg-amber-600 text-white shadow-md' 
                        : 'bg-white text-gray-600 border border-gray-200 hover:bg-amber-50'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Product Grid */}
            <div className="flex-grow overflow-y-auto p-4 md:p-6 pb-24 md:pb-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredProducts.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
            
            {/* FAB for Mobile to open chat */}
            <div className="md:hidden absolute bottom-6 right-6 z-30">
              <button 
                onClick={() => setActiveTab('chat')}
                className="bg-amber-600 text-white p-4 rounded-full shadow-xl hover:bg-amber-700 transition-transform hover:scale-105 flex items-center justify-center"
              >
                 <span className="text-2xl">🤖</span>
              </button>
            </div>
          </div>

          {/* Chat View */}
          <div className={`absolute inset-0 bg-gray-100 transition-transform duration-300 transform ${activeTab === 'chat' ? 'translate-x-0 z-20' : 'translate-x-full z-0'}`}>
            <div className="h-full w-full max-w-4xl mx-auto md:p-6">
                <div className="h-full md:rounded-3xl shadow-xl overflow-hidden">
                   <ChatInterface />
                </div>
            </div>
            {/* Back button on mobile chat view */}
            <button 
                onClick={() => setActiveTab('catalog')}
                className="md:hidden absolute top-4 right-4 z-30 bg-white/20 backdrop-blur-sm text-white p-2 rounded-full"
            >
               ✕
            </button>
          </div>

        </div>
      </main>
    </div>
  );
};

export default App;
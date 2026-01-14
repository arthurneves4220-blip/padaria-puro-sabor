import React from 'react';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const isSoldOut = product.status === 'sold_out';
  const isPreparing = product.status === 'preparing';

  return (
    <div className={`bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300 border border-amber-100 flex flex-col h-full relative ${isSoldOut ? 'opacity-75' : ''}`}>
      
      {/* Overlays de Status */}
      {isSoldOut && (
        <div className="absolute inset-0 bg-gray-900/50 z-10 flex items-center justify-center backdrop-blur-[1px]">
          <span className="bg-red-600 text-white font-bold px-4 py-2 rounded-lg transform -rotate-12 shadow-xl border-2 border-white">
            ESGOTADO
          </span>
        </div>
      )}

      {isPreparing && (
        <div className="absolute top-2 left-2 z-10">
          <span className="bg-yellow-400 text-yellow-900 text-xs font-bold px-3 py-1 rounded-full shadow border border-yellow-200 flex items-center gap-1">
            🔥 Saindo do Forno
          </span>
        </div>
      )}

      <div className="h-48 overflow-hidden relative">
        <img 
          src={product.image} 
          alt={product.name} 
          className={`w-full h-full object-cover transition-transform duration-500 ${isSoldOut ? 'grayscale' : 'hover:scale-105'}`}
        />
        <div className="absolute top-2 right-2 bg-amber-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow z-0">
          {product.category.toUpperCase()}
        </div>
      </div>
      <div className="p-4 flex flex-col flex-grow">
        <h3 className="text-lg font-bold text-gray-800 mb-1 leading-tight">{product.name}</h3>
        <p className="text-gray-500 text-sm mb-4 line-clamp-2 flex-grow">{product.description}</p>
        <div className="flex justify-between items-center mt-auto">
          <span className={`text-xl font-bold ${isSoldOut ? 'text-gray-400' : 'text-amber-600'}`}>
            R$ {product.price.toFixed(2).replace('.', ',')}
          </span>
          <button 
            className={`p-2 rounded-full transition-colors ${
              isSoldOut 
              ? 'bg-gray-100 text-gray-300 cursor-not-allowed' 
              : 'bg-amber-100 text-amber-700 hover:bg-amber-200'
            }`}
            title={isSoldOut ? "Indisponível" : "Pedir este item"}
            disabled={isSoldOut}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
import React from 'react';

interface WelcomeScreenProps {
  onStart: () => void;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onStart }) => {
  return (
    <div className="relative h-full w-full flex items-center justify-center overflow-hidden bg-gray-900">
      
      {/* Background Image with Overlay */}
      <div 
        className="absolute inset-0 z-0 opacity-60"
        style={{
          backgroundImage: 'url("https://images.unsplash.com/photo-1517433670267-08bbd4be890f?q=80&w=1280&auto=format&fit=crop")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/30 z-0"></div>

      {/* Content */}
      <div className="relative z-10 text-center px-6 max-w-lg mx-auto">
        <div className="mb-6 animate-fade-in-down">
          <div className="w-24 h-24 bg-amber-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(245,158,11,0.5)] border-4 border-white">
            <span className="text-5xl">🥐</span>
          </div>
        </div>
        
        <h1 className="text-5xl font-bold text-white mb-2 tracking-tight drop-shadow-lg">
          Puro Sabor
        </h1>
        <p className="text-amber-400 font-medium text-lg mb-8 tracking-widest uppercase">
          Padaria Artesanal
        </p>
        
        <p className="text-gray-200 text-lg mb-10 leading-relaxed font-light">
          Onde cada receita é feita com amor e tradição. 
          Faça seu pedido com nossa assistente virtual Mia e retire quentinho.
        </p>

        <button 
          onClick={onStart}
          className="group relative inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white transition-all duration-200 bg-amber-600 font-pj rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-600 hover:bg-amber-500 hover:scale-105 shadow-xl"
        >
          <span>Entrar na Padaria</span>
          <svg className="w-5 h-5 ml-2 transition-transform duration-200 group-hover:translate-x-1" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        </button>
      </div>

      <div className="absolute bottom-6 w-full text-center text-gray-400 text-xs">
         &copy; {new Date().getFullYear()} Puro Sabor • Feito com Inteligência Artificial
      </div>
    </div>
  );
};

export default WelcomeScreen;
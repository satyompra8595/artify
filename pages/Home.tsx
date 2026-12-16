import React from 'react';
import { MOCK_PRODUCTS } from '../constants';
import ProductCard from '../components/ProductCard';

const Home: React.FC = () => {
  return (
    <div className="space-y-8">
      <section className="relative bg-indigo-900 rounded-3xl overflow-hidden h-[400px] flex items-center">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1511499767150-a48a237f0083?ixlib=rb-1.2.1&auto=format&fit=crop&w=1920&q=80')] bg-cover bg-center opacity-40"></div>
        <div className="relative container mx-auto px-8">
          <h1 className="text-5xl font-extrabold text-white mb-4">Find Your Perfect Look</h1>
          <p className="text-xl text-indigo-100 mb-8 max-w-xl">
            Experience the future of eyewear shopping. Try on hundreds of styles instantly with our advanced AR technology.
          </p>
          <button className="bg-white text-indigo-900 px-8 py-3 rounded-full font-bold hover:bg-indigo-50 transition transform hover:scale-105">
            Start Exploring
          </button>
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between mb-6">
            <h2 className="text-3xl font-bold text-gray-900">Trending Now</h2>
            <div className="flex gap-2">
                {/* Filter Pills */}
                {['All', 'Sunglasses', 'Eyeglasses', 'Accessories'].map(filter => (
                    <button key={filter} className="px-4 py-1 rounded-full border border-gray-300 text-sm hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition">
                        {filter}
                    </button>
                ))}
            </div>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {MOCK_PRODUCTS.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;
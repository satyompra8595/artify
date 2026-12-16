import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../store/store';
import { ShoppingBag, User, Search, Camera } from 'lucide-react';

const Navbar: React.FC = () => {
  const cartItems = useSelector((state: RootState) => state.cart.items);
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);
  const itemCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg text-white">
                <Camera size={24} />
            </div>
            <span className="text-2xl font-bold tracking-tight text-gray-900">ARtify</span>
        </Link>

        {/* Search Bar - Desktop */}
        <div className="hidden md:flex flex-1 max-w-md mx-8">
          <div className="relative w-full">
            <input
              type="text"
              placeholder="Search for glasses, accessories..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
            <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
          </div>
        </div>

        {/* Icons */}
        <div className="flex items-center gap-6">
          <Link to={isAuthenticated ? "/profile" : "/login"} className="flex flex-col items-center cursor-pointer text-gray-600 hover:text-indigo-600 transition">
            <div className="relative">
                <User size={24} />
                {isAuthenticated && <div className="absolute top-0 right-0 w-2 h-2 bg-green-500 rounded-full border-2 border-white"></div>}
            </div>
            <span className="text-xs mt-1 hidden sm:block">
                {isAuthenticated ? user?.name.split(' ')[0] : 'Login'}
            </span>
          </Link>
          
          <Link to="/cart" className="flex flex-col items-center cursor-pointer text-gray-600 hover:text-indigo-600 transition relative">
            <ShoppingBag size={24} />
            {itemCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                {itemCount}
              </span>
            )}
            <span className="text-xs mt-1 hidden sm:block">Cart</span>
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MOCK_PRODUCTS } from '../constants';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../store/cartSlice';
import { toggleWishlist } from '../store/authSlice';
import { AppDispatch, RootState } from '../store/store';
import VirtualTryOn from '../components/VirtualTryOn';
import { ShoppingCart, Camera, Check, Star, Heart, X } from 'lucide-react';
import toast from 'react-hot-toast';
// @ts-ignore
import './ProductDetails.css';

const ProductDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const product = MOCK_PRODUCTS.find((p) => p._id === id);
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);
  
  const [isTryOnActive, setIsTryOnActive] = useState(false);

  if (!product) {
    return <div className="text-center py-20">Product not found</div>;
  }

  const isWishlisted = user?.wishlist?.includes(product._id);

  const handleAddToCart = () => {
    dispatch(addToCart(product));
    toast.success(`Added ${product.name} to cart`);
  };

  const handleToggleWishlist = async () => {
    if (!isAuthenticated) {
        toast.error("Please login to manage your wishlist");
        navigate('/login');
        return;
    }
    
    await dispatch(toggleWishlist(product._id));
    const wasWishlisted = isWishlisted; 
    if (wasWishlisted) {
        toast.success("Removed from wishlist");
    } else {
        toast.success("Added to wishlist");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
      {/* Left Column: Images/AR */}
      <div className="space-y-4">
        <div
          className={`relative w-full bg-gray-100 rounded-xl overflow-hidden shadow-lg transition-all duration-500 ease-in-out product-image ${isTryOnActive ? 'try-on' : ''}`}
        >
          {/* Static Image Layer */}
          <div 
            className={`absolute inset-0 w-full h-full transition-opacity duration-500 ease-in-out z-10 bg-white ${
              isTryOnActive ? 'opacity-0 pointer-events-none' : 'opacity-100'
            }`}
          >
            <img 
              src={product.image} 
              alt={product.name} 
              className="w-full h-full object-cover" 
            />
            <div className="absolute inset-0 bg-black/0 hover:bg-black/5 transition-colors pointer-events-none" />
            <button
                onClick={handleToggleWishlist}
                className="absolute top-4 right-4 p-3 rounded-full bg-white shadow-md hover:scale-110 transition-transform pointer-events-auto z-20"
                aria-label="Toggle wishlist"
            >
                <Heart
                    className={isWishlisted ? "fill-red-500 text-red-500" : "text-gray-400"}
                    size={24}
                />
            </button>
          </div>

          {/* AR Layer */}
          {isTryOnActive && (
            <div className="absolute inset-0 w-full h-full z-20">
                <VirtualTryOn modelUrl={product.modelUrl} category={product.category} />
            </div>
          )}
        </div>
        
        <button 
            onClick={() => setIsTryOnActive(!isTryOnActive)}
            className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all duration-300 ${
                isTryOnActive 
                ? 'bg-gray-200 text-gray-800 hover:bg-gray-300' 
                : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-200'
            }`}
        >
            {isTryOnActive ? (
                <>
                  <X size={24} />
                  Close Camera
                </>
            ) : (
                <>
                    <Camera size={24} />
                    Try On Virtually
                </>
            )}
        </button>
      </div>

      {/* Right Column: Info */}
      <div className="flex flex-col justify-center space-y-6">
        <div>
            <div className="flex items-center gap-2 mb-2">
                <span className="bg-indigo-100 text-indigo-800 text-xs font-bold px-2 py-1 rounded uppercase">{product.category.replace('_', ' ')}</span>
                <div className="flex items-center text-yellow-500 text-sm">
                    <Star size={14} fill="currentColor" />
                    <span className="ml-1 text-gray-600">{product.rating} ({product.reviews} reviews)</span>
                </div>
            </div>
            <h1 className="text-4xl font-extrabold text-gray-900 mb-4">{product.name}</h1>
            <p className="text-3xl font-light text-gray-900">₹{product.price.toLocaleString('en-IN')}</p>
        </div>

        <div className="prose prose-indigo text-gray-600">
            <p>{product.description}</p>
            <ul>
                <li>Premium lightweight frame</li>
                <li>100% UV Protection</li>
                <li>Anti-scratch coating</li>
                <li>Includes hard case and cleaning cloth</li>
            </ul>
        </div>

        <div className="pt-6 border-t border-gray-200">
            <div className="flex gap-4">
                <button 
                    onClick={handleAddToCart}
                    className="flex-1 bg-gray-900 text-white py-4 rounded-xl font-bold text-lg hover:bg-gray-800 transition flex items-center justify-center gap-2"
                >
                    <ShoppingCart size={20} />
                    Add to Cart
                </button>
            </div>
            <div className="mt-4 flex items-center gap-2 text-sm text-green-600">
                <Check size={16} />
                <span>In Stock & Ready to Ship</span>
            </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
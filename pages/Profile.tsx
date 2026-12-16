import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store/store';
import { fetchUserProfile, logout } from '../store/authSlice';
import ProductCard from '../components/ProductCard';
import { LogOut, Package, Heart, User as UserIcon } from 'lucide-react';

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { user, orders, detailedWishlist, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const [activeTab, setActiveTab] = useState<'orders' | 'wishlist'>('orders');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    dispatch(fetchUserProfile());
  }, [isAuthenticated, navigate, dispatch]);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  if (!user) return <div className="p-10 text-center">Loading profile...</div>;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 mb-8 flex flex-col md:flex-row justify-between items-center">
        <div className="flex items-center gap-4 mb-4 md:mb-0">
            <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600">
                <UserIcon size={40} />
            </div>
            <div>
                <h1 className="text-2xl font-bold text-gray-900">{user.name}</h1>
                <p className="text-gray-500">{user.email}</p>
            </div>
        </div>
        <button 
            onClick={handleLogout}
            className="flex items-center gap-2 text-red-600 hover:bg-red-50 px-4 py-2 rounded-lg transition"
        >
            <LogOut size={20} />
            Sign Out
        </button>
      </div>

      <div className="flex border-b border-gray-200 mb-8">
        <button
            onClick={() => setActiveTab('orders')}
            className={`pb-4 px-6 font-medium flex items-center gap-2 transition ${
                activeTab === 'orders' 
                ? 'border-b-2 border-indigo-600 text-indigo-600' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
        >
            <Package size={20} />
            Order History
        </button>
        <button
            onClick={() => setActiveTab('wishlist')}
            className={`pb-4 px-6 font-medium flex items-center gap-2 transition ${
                activeTab === 'wishlist' 
                ? 'border-b-2 border-indigo-600 text-indigo-600' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
        >
            <Heart size={20} />
            Wishlist ({detailedWishlist.length})
        </button>
      </div>

      {activeTab === 'orders' ? (
        <div className="space-y-6">
            {orders.length === 0 ? (
                <div className="text-center py-10 text-gray-500">No orders found.</div>
            ) : (
                orders.map((order: any) => (
                    <div key={order._id} className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                        <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                            <div>
                                <span className="text-sm text-gray-500 block">Order Placed</span>
                                <span className="font-medium text-gray-900">{new Date(order.createdAt).toLocaleDateString()}</span>
                            </div>
                            <div>
                                <span className="text-sm text-gray-500 block">Total Amount</span>
                                <span className="font-bold text-gray-900">₹{order.totalAmount.toLocaleString('en-IN')}</span>
                            </div>
                            <div>
                                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                                    order.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                }`}>
                                    {order.status}
                                </span>
                            </div>
                        </div>
                        <div className="p-6">
                            {order.items.map((item: any, idx: number) => (
                                <div key={idx} className="flex items-center gap-4 mb-4 last:mb-0">
                                    <img src={item.product.image} alt={item.product.name} className="w-16 h-16 rounded object-cover bg-gray-100" />
                                    <div>
                                        <h4 className="font-bold text-gray-900">{item.product.name}</h4>
                                        <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))
            )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {detailedWishlist.length === 0 ? (
                <div className="col-span-full text-center py-10 text-gray-500">Your wishlist is empty.</div>
            ) : (
                detailedWishlist.map((product) => (
                    <ProductCard key={product._id} product={product} />
                ))
            )}
        </div>
      )}
    </div>
  );
};

export default Profile;
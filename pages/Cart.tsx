import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store/store';
import { removeFromCart, clearCart } from '../store/cartSlice';
import { Trash2, CreditCard, FileText, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const Cart: React.FC = () => {
  const { items, total } = useSelector((state: RootState) => state.cart);
  const dispatch = useDispatch();
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleCheckout = async () => {
    setIsCheckingOut(true);
    // Simulate backend processing for Stripe/SendGrid
    setTimeout(() => {
        setIsCheckingOut(false);
        setIsSuccess(true);
        dispatch(clearCart());
        toast.success('Order placed successfully! Check your email for the invoice.');
    }, 2000);
  };

  if (isSuccess) {
      return (
          <div className="max-w-md mx-auto text-center py-20">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle className="text-green-600" size={40} />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Order Confirmed!</h2>
              <p className="text-gray-600 mb-8">Thank you for your purchase. We have sent a confirmation email with your PDF invoice to your inbox.</p>
              <button 
                onClick={() => setIsSuccess(false)}
                className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-indigo-700"
              >
                  Continue Shopping
              </button>
          </div>
      )
  }

  if (items.length === 0) {
    return (
      <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="bg-gray-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
            <CreditCard className="text-gray-300" size={40} />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
        <p className="text-gray-500 mb-8">Looks like you haven't added any items yet.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8 text-gray-900">Shopping Cart</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div key={item._id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
              <img src={item.image} alt={item.name} className="w-24 h-24 object-cover rounded-lg bg-gray-100" />
              <div className="flex-1">
                <div className="flex justify-between mb-1">
                    <h3 className="font-bold text-gray-900">{item.name}</h3>
                    <span className="font-semibold">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                </div>
                <p className="text-sm text-gray-500 mb-2">{item.category}</p>
                <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Qty: {item.quantity}</span>
                    <button
                        onClick={() => dispatch(removeFromCart(item._id))}
                        className="text-red-500 hover:bg-red-50 p-2 rounded-full transition"
                        aria-label="Remove from cart"
                    >
                        <Trash2 size={18} />
                    </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 sticky top-24">
            <h3 className="text-lg font-bold mb-4">Order Summary</h3>
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>₹{total.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span className="text-green-600">Free</span>
              </div>
              <div className="border-t pt-3 flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>₹{total.toLocaleString('en-IN')}</span>
              </div>
            </div>
            
            <button 
                onClick={handleCheckout}
                disabled={isCheckingOut}
                className="w-full bg-indigo-600 text-white py-3 rounded-lg font-bold hover:bg-indigo-700 transition disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
                {isCheckingOut ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                    <>
                        <CreditCard size={20} />
                        Checkout
                    </>
                )}
            </button>
            <p className="text-xs text-gray-400 text-center mt-4 flex items-center justify-center gap-1">
                <FileText size={12} />
                Invoice includes AR usage report
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
import { useState, useEffect } from "react";
import apiClient from "../api/apiClient";
import { useSelector, useDispatch } from "react-redux";
import {
  selectCartItems,
  selectTotalPrice,
  clearCart,
} from "../store/cart-slice";
import { useNavigate } from "react-router-dom";
import PageTitle from "./PageTitle";
import { toast } from "react-toastify";
import RazorpayPayment from "./RazorpayPayment";
import { selectUser } from "../store/auth-slice";

export default function CheckoutForm() {

  const dispatch = useDispatch();
  const cart = useSelector(selectCartItems);
  const totalPrice = useSelector(selectTotalPrice);
  const user = useSelector(selectUser);
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [orderSuccessData, setOrderSuccessData] = useState(null);
  const [address, setAddress] = useState({
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    postalCode: user?.address?.postalCode || '',
    country: user?.address?.country || 'India'
  });
  
  const isAddressComplete = address.street && address.city && address.state && address.postalCode && address.country;

  const handlePaymentSuccess = async (response) => {
    try {
      setIsProcessing(true);
      
      // First verify the payment with Razorpay
      const verificationData = {
        orderId: response.razorpay_order_id,
        paymentId: response.razorpay_payment_id,
        signature: response.razorpay_signature,
        orderDetails: {
          amount: totalPrice, // Convert to paise
          currency: 'INR',
          receipt: `order_${Date.now()}`,
          items: cart.map(item => ({
            productId: item.productId,
            name: item.name,
            price: item.price,
            quantity: item.quantity
          }))
        }
      };

      // Verify payment with backend
      const verificationResponse = await apiClient.post('/payment/razorpay/verify', verificationData);
      
      if (!verificationResponse.data.valid) {
        throw new Error('Payment verification failed');
      }

      // Create order in your backend after successful verification
      const orderData = {
        items: cart,
        total: totalPrice,
        paymentId: response.razorpay_payment_id,
        orderId: response.razorpay_order_id,
        status: 'PAYMENT_VERIFIED'
      };

      const { data } = await apiClient.post('/orders', orderData);

      // Clear cart on successful order
      dispatch(clearCart());

      // Return the order data to be used by the Razorpay component
      return data;
    } catch (error) {
      console.error('Order creation failed:', error);
      toast.error(error.response?.data?.message || 'Failed to process order. Please try again.');
      throw error; // Re-throw to be handled by the Razorpay component
    } finally {
      setIsProcessing(false);
    }
  };



  const handleProceedToPayment = (e) => {
    e.preventDefault();
    if (!isAddressComplete) {
      toast.error('Please fill in all address fields before proceeding to payment');
      return;
    }
    setShowPayment(true);
  };

  const handleAddressChange = (e) => {
    const { name, value } = e.target;
    setAddress(prev => ({
      ...prev,
      [name]: value
    }));
  };

  useEffect(() => {
    if (!showPayment && orderSuccessData) {
      navigate('/order-success', { state: { orderId: orderSuccessData.orderId } });
    }
  }, [showPayment, orderSuccessData, navigate]);

  if (showPayment) {
    return (
      <RazorpayPayment
        orderDetails={{
          amount: totalPrice,
          currency: 'INR',
        }}
        onSuccess={async (response) => {
          const data = await handlePaymentSuccess(response);
          setOrderSuccessData(data);
          return data;
        }}
        onClose={() => setShowPayment(false)}
      />
    );
  }

  return (
      <div className="container mx-auto px-4 py-8">
        <PageTitle>Checkout</PageTitle>

        <div className="max-w-4xl mx-auto bg-white dark:bg-gray-700 rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-bold mb-6 text-primary dark:text-light">
            Order Summary
          </h2>

          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-2 text-primary dark:text-light">
              Items in Cart ({cart.length})
            </h3>
            <div className="space-y-4">
              {cart.map((item) => (
                  <div key={item.id} className="flex justify-between items-center border-b pb-2">
                    <div>
                      <p className="text-primary dark:text-light">{item.name}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-300">
                        Qty: {item.quantity} × ${item.price.toFixed(2)}
                      </p>
                    </div>
                    <p className="font-medium text-primary dark:text-light">
                      ${(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
              ))}
            </div>
          </div>

          <form onSubmit={handleProceedToPayment} className="mt-8">
            <h3 className="text-xl font-semibold mb-4 text-primary dark:text-light">Shipping Address</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label htmlFor="street" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Street Address *
                </label>
                <input
                  type="text"
                  id="street"
                  name="street"
                  value={address.street}
                  onChange={handleAddressChange}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent dark:bg-gray-700 dark:text-white"
                  required
                />
              </div>
              
              <div>
                <label htmlFor="city" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  City *
                </label>
                <input
                  type="text"
                  id="city"
                  name="city"
                  value={address.city}
                  onChange={handleAddressChange}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent dark:bg-gray-700 dark:text-white"
                  required
                />
              </div>
              
              <div>
                <label htmlFor="state" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  State/Province *
                </label>
                <input
                  type="text"
                  id="state"
                  name="state"
                  value={address.state}
                  onChange={handleAddressChange}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent dark:bg-gray-700 dark:text-white"
                  required
                />
              </div>
              
              <div>
                <label htmlFor="postalCode" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  ZIP/Postal Code *
                </label>
                <input
                  type="text"
                  id="postalCode"
                  name="postalCode"
                  value={address.postalCode}
                  onChange={handleAddressChange}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent dark:bg-gray-700 dark:text-white"
                  required
                />
              </div>
              
              <div>
                <label htmlFor="country" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Country *
                </label>
                <select
                  id="country"
                  name="country"
                  value={address.country}
                  onChange={handleAddressChange}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent dark:bg-gray-700 dark:text-white"
                  required
                >
                  <option value="India">India</option>
                  <option value="United States">United States</option>
                  <option value="United Kingdom">United Kingdom</option>
                  <option value="Canada">Canada</option>
                  <option value="Australia">Australia</option>
                </select>
              </div>
            </div>

            <div className="border-t pt-6">
              <div className="flex justify-between text-lg font-semibold text-primary dark:text-light mb-6">
                <span>Total:</span>
                <span>${totalPrice.toFixed(2)}</span>
              </div>

              <button
                type="submit"
                disabled={isProcessing || cart.length === 0 || !isAddressComplete}
                className={`w-full bg-primary hover:bg-primary-dark text-white font-bold py-3 px-4 rounded-md transition ${isProcessing || cart.length === 0 || !isAddressComplete ? 'opacity-50 cursor-not-allowed' : 'hover:bg-opacity-90'}`}
              >
                {isProcessing ? 'Processing...' : 'Proceed to Payment'}
              </button>
            </div>
          </form>
        </div>
      </div>
  );
}
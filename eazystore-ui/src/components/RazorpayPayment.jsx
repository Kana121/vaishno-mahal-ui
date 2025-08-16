import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { createRazorpayOrder } from '../api/razorpay';

const RazorpayPayment = ({ orderDetails, onSuccess, onClose }) => {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const loadRazorpayScript = (src) => {
        return new Promise((resolve) => {
            const script = document.createElement('script');
            script.src = src;
            script.onload = () => {
                resolve(true);
            };
            script.onerror = () => {
                resolve(false);
            };
            document.body.appendChild(script);
        });
    };

    const displayRazorpay = (order) => {
        return new Promise((resolve) => {
            try {
                const options = {
                    key: import.meta.env.VITE_RAZORPAY_KEY_ID,
                    amount: order.amount,
                    currency: order.currency,
                    name: 'EazyStore',
                    description: 'Thank you for your purchase',
                    order_id: order.id,
                    handler: async function (response) {
                        try {
                            if (onSuccess) {
                                await onSuccess(response);
                            }
                            resolve();
                        } catch (error) {
                            console.error('Payment success handler error:', error);
                            toast.error('Error processing payment');
                            resolve();
                        }
                    },
                    prefill: {
                        name: orderDetails.name || '',
                        email: orderDetails.email || '',
                        contact: orderDetails.contact || '',
                    },
                    theme: {
                        color: '#3399cc',
                    },
                    modal: {
                        ondismiss: function() {
                            onClose && onClose();
                            resolve();
                        },
                        escape: true,
                        backdropclose: true
                    },
                    capture: true,
                    notes: {
                        payment_capture: 1,
                    },
                };

                const paymentObject = new window.Razorpay(options);
                
                paymentObject.on('payment.failed', function (response) {
                    console.error('Payment failed:', response.error);
                    toast.error('Payment failed: ' + (response.error.description || 'Unknown error'));
                    onClose && onClose();
                    resolve();
                });

                paymentObject.open();
            } catch (error) {
                console.error('Razorpay error:', error);
                setError(error.message || 'Error initializing payment');
                toast.error(error.message || 'Error initializing payment');
                resolve();
            }
        });
    };

    useEffect(() => {
        const initializePayment = async () => {
            try {
                setLoading(true);
                
                // First load the Razorpay script
                const razorpayLoaded = await loadRazorpayScript('https://checkout.razorpay.com/v1/checkout.js');
                
                if (!razorpayLoaded) {
                    throw new Error('Failed to load Razorpay script');
                }

                // Create the Razorpay order
                const order = await createRazorpayOrder({
                    amount: orderDetails.amount * 100, // Convert to paise
                    currency: orderDetails.currency || 'INR',
                    receipt: `order_${Date.now()}`,
                });
                
                // Display the Razorpay payment modal
                await displayRazorpay(order);
                
                // Only close after the payment is completed or modal is dismissed
                onClose && onClose();
                
            } catch (error) {
                console.error('Payment initialization error:', error);
                setError(error.message || 'Failed to initialize payment');
                toast.error(error.message || 'Failed to initialize payment');
                onClose && onClose();
            } finally {
                setLoading(false);
            }
        };

        initializePayment();
    }, []);

    if (loading) {
        return (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
                    <p className="text-lg font-medium text-gray-800 dark:text-white">Redirecting to payment...</p>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-2">Please complete the payment in the Razorpay window</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl text-center max-w-md">
                    <div className="text-red-500 text-4xl mb-4">⚠️</div>
                    <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">Payment Error</h3>
                    <p className="text-gray-600 dark:text-gray-300 mb-6">{error}</p>
                    <button
                        onClick={onClose}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                    >
                        Close
                    </button>
                </div>
            </div>
        );
    }

    return null;
};

export default RazorpayPayment;
import apiClient from './apiClient';
import { toast } from 'react-toastify';

export const createRazorpayOrder = async (orderData) => {
    try {
        // const response = await apiClient.post('/api/payment/razorpay/create-order', orderData);
        const response = await apiClient.post('/payment/razorpay', orderData);
        return response.data;
    } catch (error) {
        console.error('Error creating Razorpay order:', error);
        toast.error('Failed to create payment order');
        throw error;
    }
};

export const verifyPayment = async (paymentData) => {
    try {
        const response = await apiClient.post('/api/v1/payment/razorpay/verify', paymentData, {
            headers: {
                'Content-Type': 'application/json',
            },
            withCredentials: true
        });
        
        if (!response.data.success) {
            throw new Error(response.data.message || 'Payment verification failed');
        }
        
        return response.data;
    } catch (error) {
        console.error('Error verifying payment:', error);
        toast.error(error.response?.data?.message || 'Payment verification failed');
        throw error;
    }
};

export const loadRazorpayScript = () => {
    return new Promise((resolve) => {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.async = true;
        script.onload = () => {
            resolve(true);
        };
        script.onerror = () => {
            resolve(false);
        };
        document.body.appendChild(script);
    });
};

export const formatAmount = (amount) => {
    // Convert to paise (smallest currency unit for INR)
    return Math.round(amount * 100);
};
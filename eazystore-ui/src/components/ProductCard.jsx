import React, { useMemo } from "react";
import Price from "./Price";
import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { addToCart } from "../store/cart-slice";

// Helper function to safely parse JSON arrays
const parseJsonArray = (jsonString) => {
  if (!jsonString) return [];
  try {
    // Handle cases where the array might be stringified multiple times
    let parsed = jsonString;
    while (typeof parsed === 'string') {
      parsed = JSON.parse(parsed);
    }
    return Array.isArray(parsed) ? parsed : [parsed];
  } catch (e) {
    console.error('Error parsing JSON array:', e);
    return [];
  }
};

export default function ProductCard({ product }) {
  const dispatch = useDispatch();
  
  // Parse colors and sizes from the product data
  const colors = useMemo(() => parseJsonArray(product.colors?.[0] || '[]'), [product.colors]);
  const sizes = useMemo(() => parseJsonArray(product.sizes?.[0] || '[]'), [product.sizes]);
  
  // Check if product is in stock
  const isInStock = (product.quantity || 0) > 0;
  
  // Get first available image or placeholder
  const imageUrl = useMemo(() => {
    if (product.images && product.images.length > 0) {
      const img = product.images[0];
      return img.startsWith('data:image') ? img : `data:image/jpeg;base64,${img}`;
    }
    return 'https://via.placeholder.com/300x300?text=No+Image';
  }, [product.images]);

  return (
    <div className="w-72 rounded-md mx-auto border border-gray-300 dark:border-gray-600 shadow-md overflow-hidden flex flex-col bg-white dark:bg-gray-800 hover:border-primary dark:hover:border-lighter transition">
      <Link
        to={`/products/${product.productId}`}
        state={{ product }}
        className="relative w-full h-72 border-b border-gray-300 dark:border-gray-600 overflow-hidden"
      >
        <img
          src={imageUrl}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 ease-in-out hover:scale-110"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = 'https://via.placeholder.com/300x300?text=No+Image';
          }}
        />
        {!isInStock && (
          <div className="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
            Out of Stock
          </div>
        )}
      </Link>
      
      <div className="p-4 flex flex-col font-primary">
        <div className="flex justify-between items-start mb-1">
          <h2 className="text-lg font-semibold text-primary dark:text-light line-clamp-1">
            {product.name}
          </h2>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            {product.category}
          </div>
        </div>
        
        {product.subcategory && (
          <div className="text-sm text-gray-500 dark:text-gray-400 mb-2">
            {product.subcategory}
          </div>
        )}
        
        <p className="text-sm text-gray-600 dark:text-lighter mb-3 line-clamp-2 h-10">
          {product.description || 'No description available'}
        </p>
        
        {/* Colors */}
        {colors.length > 0 && (
          <div className="flex items-center mb-2">
            <span className="text-xs text-gray-500 dark:text-gray-400 mr-2">Colors:</span>
            <div className="flex space-x-1">
              {colors.slice(0, 3).map((color, index) => (
                <div
                  key={index}
                  className="w-4 h-4 rounded-full border border-gray-200 dark:border-gray-600"
                  style={{ backgroundColor: color }}
                  title={color}
                />
              ))}
              {colors.length > 3 && (
                <span className="text-xs text-gray-400">+{colors.length - 3}</span>
              )}
            </div>
          </div>
        )}
        
        {/* Sizes */}
        {sizes.length > 0 && (
          <div className="flex items-center mb-3">
            <span className="text-xs text-gray-500 dark:text-gray-400 mr-2">Sizes:</span>
            <div className="flex flex-wrap gap-1">
              {sizes.slice(0, 3).map((size, index) => (
                <span 
                  key={index}
                  className="text-xs px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-gray-700 dark:text-gray-200"
                >
                  {size}
                </span>
              ))}
              {sizes.length > 3 && (
                <span className="text-xs text-gray-400">+{sizes.length - 3}</span>
              )}
            </div>
          </div>
        )}
        
        <div className="flex items-center justify-between mt-auto">
          <div className="flex flex-col">
            <div className="text-lg font-bold text-primary dark:text-light">
              <Price currency="$" price={product.price} />
            </div>
            {isInStock ? (
              <span className="text-xs text-green-600 dark:text-green-400">
                In Stock ({product.quantity})
              </span>
            ) : (
              <span className="text-xs text-red-600 dark:text-red-400">
                Out of Stock
              </span>
            )}
          </div>
          <button
            className={`px-4 py-2 rounded-md font-medium text-sm transition-colors ${
              isInStock
                ? 'bg-primary dark:bg-light text-white dark:text-primary hover:bg-primary-dark dark:hover:bg-light/90'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
            }`}
            onClick={() => isInStock && dispatch(addToCart({ product, quantity: 1 }))}
            disabled={!isInStock}
          >
            {isInStock ? 'Add to Cart' : 'Out of Stock'}
          </button>
        </div>
      </div>
    </div>
  );
}

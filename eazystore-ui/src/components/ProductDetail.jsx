import { useLocation, useNavigate, Link } from "react-router-dom";
import { useState, useEffect, useMemo, useRef } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useDispatch } from "react-redux";
import {
  faArrowLeft,
  faShoppingCart,
  faChevronLeft,
  faChevronRight,
  faTimes,
  faStar,
  faStarHalfAlt,
} from "@fortawesome/free-solid-svg-icons";
import { addToCart } from "../store/cart-slice";
import Price from "./Price";

// Helper function to safely parse JSON arrays
const parseJsonArray = (jsonString) => {
  if (!jsonString) return [];
  try {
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

// Star rating component
const StarRating = ({ rating = 0 }) => {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

  return (
    <div className="flex items-center">
      {[...Array(fullStars)].map((_, i) => (
        <FontAwesomeIcon key={`full-${i}`} icon={faStar} className="text-yellow-400 w-4 h-4" />
      ))}
      {hasHalfStar && <FontAwesomeIcon icon={faStarHalfAlt} className="text-yellow-400 w-4 h-4" />}
      {[...Array(emptyStars)].map((_, i) => (
        <FontAwesomeIcon key={`empty-${i}`} icon={faStar} className="text-gray-300 w-4 h-4" />
      ))}
      <span className="ml-2 text-sm text-gray-600 dark:text-gray-400">
        ({rating.toFixed(1)})
      </span>
    </div>
  );
};

export default function ProductDetail() {
  const location = useLocation();
  const product = location.state?.product;
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);
  const zoomRef = useRef(null);
  const [isHovering, setIsHovering] = useState(false);
  const [backgroundPosition, setBackgroundPosition] = useState("center");
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showLightbox, setShowLightbox] = useState(false);
  const dispatch = useDispatch();

  // Parse colors and sizes from the product data
  const colors = useMemo(() => parseJsonArray(product?.colors?.[0] || '[]'), [product?.colors]);
  const sizes = useMemo(() => parseJsonArray(product?.sizes?.[0] || '[]'), [product?.sizes]);
  
  // Check if product is in stock
  const isInStock = (product?.quantity || 0) > 0;
  
  // Get first available image or placeholder
  const imageUrl = useMemo(() => {
    if (product?.images && product.images.length > 0) {
      const img = product.images[0];
      return img.startsWith('data:image') ? img : `data:image/jpeg;base64,${img}`;
    }
    return 'https://via.placeholder.com/800x800?text=No+Image';
  }, [product?.images]);
  
  // Set current image when index changes
  const [currentImage, setCurrentImage] = useState(imageUrl);
  
  useEffect(() => {
    if (product?.images && product.images.length > 0) {
      const img = product.images[currentImageIndex];
      setCurrentImage(img.startsWith('data:image') ? img : `data:image/jpeg;base64,${img}`);
    }
  }, [currentImageIndex, product?.images]);

  // Handle image navigation
  const nextImage = () => {
    if (!product?.images || product.images.length <= 1) return;
    setCurrentImageIndex(prevIndex => 
      prevIndex === product.images.length - 1 ? 0 : prevIndex + 1
    );
  };

  const prevImage = () => {
    if (!product?.images || product.images.length <= 1) return;
    setCurrentImageIndex(prevIndex => 
      prevIndex === 0 ? product.images.length - 1 : prevIndex - 1
    );
  };

  const selectImage = (index) => {
    if (!product?.images || index < 0 || index >= product.images.length) return;
    setCurrentImageIndex(index);
  };

  const toggleLightbox = () => {
    if (!product?.images || product.images.length === 0) return;
    setShowLightbox(!showLightbox);
  };

  const handleAddToCart = () => {
    if (quantity < 1 || !product) return;
    dispatch(addToCart({ product, quantity }));
  };

  const handleMouseMove = (e) => {
    if (!zoomRef.current) return;
    const { left, top, width, height } = zoomRef.current.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setBackgroundPosition(`${x}% ${y}%`);
  };

  const handleMouseEnter = () => setIsHovering(true);

  const handleMouseLeave = () => {
    setIsHovering(false);
    setBackgroundPosition("center");
  };

  const handleViewCart = () => navigate("/cart");

  // Handle case when product is not found
  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-darkbg py-8 px-4 sm:px-6 lg:px-8 font-primary">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 text-center">
            <h2 className="text-2xl font-bold text-primary dark:text-light mb-4">Product Not Found</h2>
            <p className="text-gray-600 dark:text-gray-300 mb-6">The requested product could not be found.</p>
            <Link
              to="/products"
              className="inline-flex items-center px-4 py-2 bg-primary dark:bg-light text-white dark:text-black rounded-md hover:bg-dark dark:hover:bg-lighter transition"
            >
              <FontAwesomeIcon icon={faArrowLeft} className="mr-2" />
              Back to Products
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-darkbg py-8 px-4 sm:px-6 lg:px-8 font-primary">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-6">
            {/* Product Images */}
            <div className="relative">
              {/* Main Product Image */}
              <div
                ref={zoomRef}
                onMouseMove={isHovering ? handleMouseMove : null}
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
                onClick={toggleLightbox}
                className="relative aspect-square w-full bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden cursor-zoom-in"
                style={{
                  backgroundImage: `url(${currentImage})`,
                  backgroundSize: isHovering ? '200%' : 'contain',
                  backgroundPosition: backgroundPosition,
                  backgroundRepeat: 'no-repeat',
                }}
              >
                <img
                  src={currentImage}
                  alt={product.name}
                  className="w-full h-full object-cover opacity-0"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = 'https://via.placeholder.com/800x800?text=No+Image';
                  }}
                />
                
                {/* Stock Status Badge */}
                {!isInStock && (
                  <div className="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
                    Out of Stock
                  </div>
                )}
                
                {/* Navigation Arrows */}
                {product.images && product.images.length > 1 && (
                  <>
                    <button
                      onClick={(e) => { e.stopPropagation(); prevImage(); }}
                      className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-white/80 dark:bg-gray-800/80 text-gray-800 dark:text-white rounded-full w-10 h-10 flex items-center justify-center shadow-lg hover:bg-white dark:hover:bg-gray-700 transition-all"
                    >
                      <FontAwesomeIcon icon={faChevronLeft} />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); nextImage(); }}
                      className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-white/80 dark:bg-gray-800/80 text-gray-800 dark:text-white rounded-full w-10 h-10 flex items-center justify-center shadow-lg hover:bg-white dark:hover:bg-gray-700 transition-all"
                    >
                      <FontAwesomeIcon icon={faChevronRight} />
                    </button>
                  </>
                )}
              </div>

              {/* Thumbnail Gallery */}
              {product.images && product.images.length > 1 && (
                <div className="flex space-x-2 mt-4 overflow-x-auto py-2">
                  {product.images.map((img, index) => (
                    <div
                      key={index}
                      onClick={() => selectImage(index)}
                      className={`flex-shrink-0 w-16 h-16 border-2 rounded-md overflow-hidden cursor-pointer transition-all ${
                        index === currentImageIndex
                          ? 'border-primary dark:border-light shadow-md'
                          : 'border-gray-300 dark:border-gray-600 hover:border-primary/50 dark:hover:border-light/50'
                      }`}
                    >
                      <img
                        src={img.startsWith('data:image') ? img : `data:image/jpeg;base64,${img}`}
                        alt={`${product.name} thumbnail ${index + 1}`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = 'https://via.placeholder.com/100?text=Image';
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Product Details */}
            <div className="space-y-6">
              {/* Back to Products Link - Mobile */}
              <Link
                to="/products"
                className="inline-flex items-center text-primary dark:text-light hover:text-dark dark:hover:text-lighter transition md:hidden mb-4"
              >
                <FontAwesomeIcon icon={faArrowLeft} className="mr-2" />
                Back to Products
              </Link>

              {/* Product Title and Category */}
              <div>
                <h1 className="text-3xl font-bold text-primary dark:text-light mb-2">
                  {product.name}
                </h1>
                <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400 mb-4">
                  {product.category && (
                    <span>Category: {product.category}</span>
                  )}
                  {product.subcategory && (
                    <span>• Subcategory: {product.subcategory}</span>
                  )}
                </div>
              </div>

              {/* Rating */}
              <div className="flex items-center">
                <StarRating rating={product.rating || 0} />
                <span className="ml-4 text-sm text-gray-500 dark:text-gray-400">
                  ({product.reviewCount || 0} reviews)
                </span>
              </div>

              {/* Price */}
              <div className="text-2xl font-bold text-primary dark:text-light">
                <Price price={product.price} />
              </div>

              {/* Stock Status */}
              <div className={`text-sm ${isInStock ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                {isInStock ? 'In Stock' : 'Out of Stock'}
                {isInStock && product.quantity && (
                  <span className="text-gray-500 dark:text-gray-400 ml-2">
                    ({product.quantity} available)
                  </span>
                )}
              </div>

              {/* Description */}
              <div className="prose dark:prose-invert max-w-none">
                <h3 className="text-lg font-semibold text-primary dark:text-light mb-2">
                  Description
                </h3>
                <p className="text-gray-700 dark:text-gray-300">
                  {product.description || 'No description available.'}
                </p>
              </div>

              {/* Colors */}
              {colors.length > 0 && (
                <div className="pt-2">
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Colors:
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {colors.map((color, index) => (
                      <div
                        key={index}
                        className="w-8 h-8 rounded-full border border-gray-300 dark:border-gray-600"
                        style={{ backgroundColor: color }}
                        title={color}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Sizes */}
              {sizes.length > 0 && (
                <div className="pt-2">
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Sizes:
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {sizes.map((size, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 text-sm border rounded-md bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-gray-200"
                      >
                        {size}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity and Add to Cart */}
              <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <label htmlFor="quantity" className="text-gray-700 dark:text-gray-300">
                      Quantity:
                    </label>
                    <input
                      type="number"
                      id="quantity"
                      min="1"
                      max={product.quantity || 1}
                      value={quantity}
                      onChange={(e) => {
                        const value = parseInt(e.target.value) || 1;
                        setQuantity(Math.max(1, Math.min(value, product.quantity || 1)));
                      }}
                      className="w-20 px-2 py-1 border rounded-md focus:ring focus:ring-primary dark:focus:ring-light focus:outline-none dark:bg-gray-700 dark:border-gray-600"
                      disabled={!isInStock}
                    />
                  </div>

                  <button
                    onClick={handleAddToCart}
                    disabled={!isInStock}
                    className={`px-6 py-2 rounded-md font-medium transition-colors ${
                      isInStock
                        ? 'bg-primary dark:bg-light text-white dark:text-primary hover:bg-primary-dark dark:hover:bg-light/90'
                        : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    {isInStock ? 'Add to Cart' : 'Out of Stock'}
                    <FontAwesomeIcon icon={faShoppingCart} className="ml-2" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox Modal */}
      {showLightbox && (
        <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4" onClick={toggleLightbox}>
          <div className="relative max-w-4xl w-full max-h-[90vh]" onClick={e => e.stopPropagation()}>
            <button
              onClick={toggleLightbox}
              className="absolute -top-10 right-0 text-white text-2xl z-10"
            >
              <FontAwesomeIcon icon={faTimes} />
            </button>
            
            <div className="relative w-full h-full bg-black rounded-lg overflow-hidden">
              <img
                src={currentImage}
                alt={product.name}
                className="w-full h-full object-contain max-h-[80vh]"
              />
              
              {product.images && product.images.length > 1 && (
                <>
                  <button
                    onClick={(e) => { e.stopPropagation(); prevImage(); }}
                    className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/20 text-white rounded-full w-10 h-10 flex items-center justify-center hover:bg-white/30 transition-all"
                  >
                    <FontAwesomeIcon icon={faChevronLeft} />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); nextImage(); }}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/20 text-white rounded-full w-10 h-10 flex items-center justify-center hover:bg-white/30 transition-all"
                  >
                    <FontAwesomeIcon icon={faChevronRight} />
                  </button>
                </>
              )}
            </div>
            
            {product.images && product.images.length > 1 && (
              <div className="flex justify-center mt-4 space-x-2">
                {product.images.map((_, index) => (
                  <button
                    key={index}
                    onClick={(e) => { e.stopPropagation(); selectImage(index); }}
                    className={`w-3 h-3 rounded-full transition-colors ${
                      index === currentImageIndex ? 'bg-white' : 'bg-white/50 hover:bg-white/70'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

import { useState, useEffect, useRef } from "react";
import {
  FiArrowRight,
  FiClock,
  FiTag,
  FiTruck,
  FiShield, // For women's wear (we'll differentiate with color)
  FiUsers,       // For kids collection
  FiSun,         // For seasonal styles
  FiShoppingBag, FiUser  // Alternative for women's wear
} from "react-icons/fi";
import PageHeading from "./PageHeading";
import ProductListings from "./ProductListings";
import apiClient from "../api/apiClient";
import { useLoaderData } from "react-router-dom";
import { cleanProductsData } from "../utils/formatUtils";

const categories = [
  {
    name: "Men's Outfits",
    icon: <FiUser className="w-12 h-12 text-blue-100" />,
    gradient: "from-blue-500 to-indigo-600"
  },
  {
    name: "Women's Wear",
    icon: <FiShoppingBag className="w-12 h-12 text-pink-100" />,
    gradient: "from-pink-500 to-rose-600"
  },
  {
    name: "Kids Collection",
    icon: <FiUsers className="w-12 h-12 text-green-100" />,
    gradient: "from-green-500 to-emerald-600"
  },
  {
    name: "Seasonal Styles",
    icon: <FiSun className="w-12 h-12 text-amber-100" />,
    gradient: "from-amber-500 to-orange-600"
  },
];

const features = [
  { icon: <FiTruck className="w-8 h-8" />, title: "Free Shipping", description: "On orders over $50" },
  { icon: <FiClock className="w-8 h-8" />, title: "24/7 Support", description: "Dedicated support" },
  { icon: <FiShield className="w-8 h-8" />, title: "Secure Payment", description: "100% secure payment" },
  { icon: <FiTag className="w-8 h-8" />, title: "Hot Offers", description: "Discounts up to 70%" },
];

export default function Home() {
  const products = useLoaderData();
  console.log('Products from loader:', products);
  
  const [currentSlide, setCurrentSlide] = useState(0);
  const featuredProductsRef = useRef(null);
  
  // Log when component mounts and updates
  useEffect(() => {
    console.log('Home component mounted with products:', products);
    return () => console.log('Home component unmounting');
  }, [products]);

  const heroSlides = [
    {
      title: "New Collection ",
      description: "Discover the latest trends in fashion. Up to 50% off on new arrivals.",
      buttonText: "Shop Now",
      image: "https://images.unsplash.com/photo-1529720317453-c8da503f2051?q=80&w=870&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
    },
    {
      title: "New Arrivals",
      description: "Explore our newest collection of stylish and comfortable clothing.",
      buttonText: "View Collection",
      image: "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?q=80&w=1470"
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev === heroSlides.length - 1 ? 0 : prev + 1));
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const scrollToFeaturedProducts = () => {
    featuredProductsRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  };

  return (
      <div className="bg-gray-50 dark:bg-gray-900">
        {/* Hero Slider */}
        <div className="relative h-[500px] overflow-hidden">
          {heroSlides.map((slide, index) => (
              <div
                  key={index}
                  className={`absolute inset-0 transition-opacity duration-1000 ${index === currentSlide ? 'opacity-100' : 'opacity-0'}`}
              >
                <div className="absolute inset-0 bg-black/30 z-10"></div>
                <img
                    src={slide.image}
                    alt={slide.title}
                    className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 flex items-center justify-center text-center z-20 px-4">
                  <div className="max-w-3xl">
                    <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">{slide.title}</h1>
                    <p className="text-xl md:text-2xl text-white mb-8">{slide.description}</p>
                    <button
                        onClick={scrollToFeaturedProducts}
                        className="inline-flex items-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-gray-900 bg-white hover:bg-gray-100 md:py-4 md:text-lg md:px-10 transition-colors"
                    >
                      {slide.buttonText} <FiArrowRight className="ml-2" />
                    </button>
                  </div>
                </div>
              </div>
          ))}
          <div className="absolute bottom-4 left-0 right-0 flex justify-center space-x-2 z-20">
            {heroSlides.map((_, index) => (
                <button
                    key={index}
                    onClick={() => setCurrentSlide(index)}
                    className={`w-3 h-3 rounded-full ${index === currentSlide ? 'bg-white' : 'bg-white/50'}`}
                    aria-label={`Go to slide ${index + 1}`}
                />
            ))}
          </div>
        </div>

        {/* Features */}
        <div className="bg-white dark:bg-gray-800 py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {features.map((feature, index) => (
                  <div key={index} className="text-center p-6 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors">
                    <div className="mx-auto h-16 w-16 flex items-center justify-center rounded-full bg-indigo-100 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-300 mb-4">
                      {feature.icon}
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-1">{feature.title}</h3>
                    <p className="text-gray-600 dark:text-gray-300">{feature.description}</p>
                  </div>
              ))}
            </div>
          </div>
        </div>

        {/* Categories */}
        <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8 py-16">
          <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-12">Shop by Category</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((category, index) => (
                <button
                    key={index}
                    onClick={scrollToFeaturedProducts}
                    className={`group relative h-64 rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 bg-gradient-to-br ${category.gradient}`}
                >
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                    <div className="bg-white/20 p-4 rounded-full backdrop-blur-sm mb-4 group-hover:scale-110 transition-transform duration-300">
                      {category.icon}
                    </div>
                    <h3 className="text-2xl font-bold text-white transform group-hover:scale-105 transition-transform duration-300">
                      {category.name}
                    </h3>
                  </div>
                </button>
            ))}
          </div>
        </div>

        {/* Featured Products */}
        <div ref={featuredProductsRef} className="bg-gray-50 dark:bg-gray-900 py-16">
          <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8">
            <PageHeading title="Featured Products">
              Discover our handpicked selection of premium products
            </PageHeading>
            <ProductListings products={products} />
          </div>
        </div>
      </div>
  );
}

export async function productsLoader() {
  console.log('productsLoader called');
  try {
    console.log('Making API call to /admin/products/all');
    const response = await apiClient.get("/admin/products/all");
    console.log('API Response:', response);
    
    if (!response.data) {
      console.warn('No products data received from the server');
      return [];
    }
    
    // Clean the product data before returning it
    const cleanedProducts = cleanProductsData(Array.isArray(response.data) ? response.data : []);
    console.log('Cleaned products:', cleanedProducts);
    return cleanedProducts;
  } catch (error) {
    console.error('Error in productsLoader:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
      config: {
        url: error.config?.url,
        method: error.config?.method,
        headers: error.config?.headers
      }
    });
    return [];
  }
}
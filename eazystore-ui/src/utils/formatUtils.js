/**
 * Cleans and formats product data from the API
 * @param {Object} product - The product object from the API
 * @returns {Object} - The cleaned product object
 */
export const cleanProductData = (product) => {
  if (!product) return product;
  
  // Create a deep copy to avoid mutating the original
  const cleanedProduct = { ...product };
  
  // Clean colors array
  if (Array.isArray(cleanedProduct.colors)) {
    cleanedProduct.colors = cleanedProduct.colors.flatMap(color => {
      try {
        // If the color is a string that looks like JSON, parse it
        if (typeof color === 'string' && color.trim().startsWith('[')) {
          return JSON.parse(color.replace(/\s+/g, ''));
        }
        // Otherwise, clean the string
        return color.replace(/[\"\[\]\s]/g, '');
      } catch (e) {
        console.warn('Error parsing color:', color, e);
        return [];
      }
    }).filter(Boolean);
  }
  
  // Clean sizes array
  if (Array.isArray(cleanedProduct.sizes)) {
    cleanedProduct.sizes = cleanedProduct.sizes.flatMap(size => {
      try {
        // If the size is a string that looks like JSON, parse it
        if (typeof size === 'string' && size.trim().startsWith('[')) {
          return JSON.parse(size.replace(/\s+/g, ''));
        }
        // Otherwise, clean the string and convert to uppercase
        return size.replace(/[\"\[\]\s]/g, '').toUpperCase();
      } catch (e) {
        console.warn('Error parsing size:', size, e);
        return [];
      }
    }).filter(Boolean);
  }
  
  return cleanedProduct;
};

/**
 * Cleans and formats an array of products from the API
 * @param {Array} products - Array of product objects
 * @returns {Array} - Array of cleaned product objects
 */
export const cleanProductsData = (products) => {
  if (!Array.isArray(products)) return [];
  return products.map(cleanProductData);
};

// Example: Updated ProductListing component to use real API
import React, { useState, useEffect } from 'react';
import { productAPI, Product } from '../lib/api';

export function ProductListing({ onPageChange, onAddToCart }: ProductListingProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const response = await productAPI.getProducts();
      setProducts(response.products);
    } catch (err) {
      setError('Failed to load products');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async (productId: string) => {
    try {
      await cartAPI.addToCart(productId, 1);
      onAddToCart(productId); // Update local state
      // Show success message
    } catch (err) {
      console.error('Failed to add to cart:', err);
      // Show error message
    }
  };

  if (loading) return <div>Loading products...</div>;
  if (error) return <div>Error: {error}</div>;

  // Rest of your component...
}
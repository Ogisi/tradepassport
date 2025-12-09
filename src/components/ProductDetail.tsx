import React, { useState, useEffect } from 'react';
import { Star, Heart, ShoppingCart, Shield, Truck, RotateCcw, Share2, ChevronLeft, ChevronRight, Plus, Minus } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useCart } from '../lib/CartContext';
import { productAPI, Product } from '../lib/api';
import { useAuth } from '../lib/AuthContext';
import { Textarea } from './ui/textarea';
import { toast } from 'sonner';

interface ProductDetailProps {
  productId?: string;
  onPageChange: (page: string) => void;
}

export function ProductDetail({ productId, onPageChange }: ProductDetailProps) {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [isFavorite, setIsFavorite] = useState(false);
  const [reviews, setReviews] = useState<any[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  // Load product data when component mounts or productId changes
  useEffect(() => {
    if (productId) {
      loadProduct(productId);
      loadReviews(productId);
    }
  }, [productId]);

  const loadProduct = async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const productData = await productAPI.getProduct(id);
      console.log('📦 Loaded product data:', productData);
      console.log('📦 Product images:', productData.images);
      console.log('📦 Images type:', typeof productData.images);
      console.log('📦 Is array?', Array.isArray(productData.images));
      console.log('📦 Images length:', Array.isArray(productData.images) ? productData.images.length : 'N/A');
      setProduct(productData);
      setCurrentImageIndex(0); // Reset to first image
    } catch (err) {
      setError('Failed to load product');
      console.error('Error loading product:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadReviews = async (productId: string) => {
    setReviewsLoading(true);
    try {
      console.log('📥 Loading reviews for product:', productId);
      const { supabase } = await import('../lib/supabaseClient');
      const { data, error } = await supabase
        .from('reviews')
        .select(`
          *,
          users (
            first_name,
            last_name,
            email
          )
        `)
        .eq('product_id', productId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('❌ Error loading reviews:', error);
        console.error('Error details:', JSON.stringify(error, null, 2));
        setReviews([]);
      } else {
        console.log('✅ Loaded reviews:', data);
        console.log('✅ Reviews count:', data?.length || 0);
        setReviews(data || []);
      }
    } catch (err) {
      console.error('❌ Error loading reviews:', err);
      setReviews([]);
    } finally {
      setReviewsLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (!product) return;
    try {
      await addToCart(product.id, quantity);
    } catch (error) {
      console.error('Failed to add to cart:', error);
    }
  };

  const relatedProducts = [
    {
      id: '2',
      name: 'Ankara Print Fabric',
      price: 34.99,
      image: 'https://images.unsplash.com/photo-1655682604613-5c59a1ddd45e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhZnJpY2FuJTIwZmFzaGlvbiUyMGNsb3RoaW5nJTIwdHJhZGl0aW9uYWx8ZW58MXx8fHwxNzU5MzQzOTU0fDA&ixlib=rb-4.1.0&q=80&w=1080',
      rating: 4.7
    },
    {
      id: '3',
      name: 'Traditional Mud Cloth',
      price: 67.99,
      image: 'https://images.unsplash.com/photo-1758188408858-0f5389c35f50?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhZnJpY2FuJTIwdGV4dGlsZXMlMjBjb2xvcmZ1bCUyMHBhdHRlcm5zfGVufDF8fHx8MTc1OTM0Mzk1M3ww&ixlib=rb-4.1.0&q=80&w=1080',
      rating: 4.9
    }
  ];

  const increaseQuantity = () => {
    if (product?.stock && quantity < product.stock) {
      setQuantity(prev => prev + 1);
    }
  };

  const decreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity(prev => prev - 1);
    }
  };

  const handleReviewSubmit = async () => {
    if (!user) {
      toast.error('Please log in to submit a review');
      return;
    }
    if (!product) return;
    
    if (!newReview.comment.trim()) {
      toast.error('Please write a review comment');
      return;
    }
    
    setSubmittingReview(true);
    try {
      console.log('📝 Submitting review:', {
        product_id: product.id,
        user_id: user.id,
        rating: newReview.rating,
        comment: newReview.comment
      });
      
      const { supabase } = await import('../lib/supabaseClient');
      const { data, error } = await supabase
        .from('reviews')
        .insert([
          {
            product_id: product.id,
            user_id: user.id,
            rating: newReview.rating,
            comment: newReview.comment,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }
        ])
        .select();

      if (error) {
        console.error('❌ Error submitting review:', error);
        console.error('Error details:', JSON.stringify(error, null, 2));
        toast.error(`Failed to submit review: ${error.message}`);
      } else {
        console.log('✅ Review submitted successfully:', data);
        toast.success('Review submitted successfully!');
        setNewReview({ rating: 5, comment: '' });
        // Reload both reviews and product data to update count
        await Promise.all([
          loadReviews(product.id),
          loadProduct(product.id)
        ]);
      }
    } catch (err: any) {
      console.error('❌ Error submitting review:', err);
      toast.error(`Failed to submit review: ${err.message || 'Unknown error'}`);
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-[#2d5016] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading product...</p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">{error || 'Product not found'}</p>
          <Button onClick={() => onPageChange('products')} variant="outline">
            Back to Products
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <nav className="mb-8">
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <button onClick={() => onPageChange('home')} className="hover:text-[#2d5016]">
              Home
            </button>
            <span>/</span>
            <button onClick={() => onPageChange('products')} className="hover:text-[#2d5016]">
              Products
            </button>
            <span>/</span>
            <span className="text-[#2d5016]">{product.name}</span>
          </div>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-12">
          {/* Product Images */}
          <div className="space-y-4">
            {/* Main Image */}
            <div className="relative bg-white rounded-lg overflow-hidden">
              <ImageWithFallback
                src={product.images && product.images.length > 0 ? product.images[currentImageIndex] : product.image}
                alt={product.name}
                className="w-full h-96 lg:h-[500px] object-cover"
              />
              
              <button
                onClick={() => setIsFavorite(!isFavorite)}
                className="absolute top-4 right-4 bg-white/80 hover:bg-white p-2 rounded-full transition-colors"
              >
                <Heart className={`h-5 w-5 ${isFavorite ? 'text-red-500 fill-current' : 'text-gray-600'}`} />
              </button>

              {/* Navigation Arrows - only show if multiple images */}
              {product.images && product.images.length > 1 && (
                <>
                  <button
                    onClick={() => setCurrentImageIndex((prev) => (prev === 0 ? product.images!.length - 1 : prev - 1))}
                    className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/80 hover:bg-white p-2 rounded-full transition-colors"
                  >
                    <ChevronLeft className="h-5 w-5 text-gray-600" />
                  </button>
                  <button
                    onClick={() => setCurrentImageIndex((prev) => (prev === product.images!.length - 1 ? 0 : prev + 1))}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/80 hover:bg-white p-2 rounded-full transition-colors"
                  >
                    <ChevronRight className="h-5 w-5 text-gray-600" />
                  </button>

                  {/* Image Counter */}
                  <div className="absolute bottom-4 right-4 bg-black/60 text-white px-3 py-1 rounded-full text-sm">
                    {currentImageIndex + 1} / {product.images.length}
                  </div>
                </>
              )}
            </div>

            {/* Thumbnail Images - only show if multiple images */}
            {product.images && product.images.length > 1 && (
              <div className="grid grid-cols-5 gap-2">
                {product.images.map((img, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`relative rounded-lg overflow-hidden border-2 transition-all ${
                      currentImageIndex === index ? 'border-[#2d5016]' : 'border-transparent hover:border-gray-300'
                    }`}
                  >
                    <ImageWithFallback
                      src={img}
                      alt={`${product.name} - ${index + 1}`}
                      className="w-full h-16 object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Details */}
          <div className="space-y-6">
            <div>
              <Badge className="mb-2 bg-[#d2691e] text-white">{product.category}</Badge>
              <h1 className="text-3xl font-bold text-[#2d5016] mb-2">{product.name}</h1>
              
              <div className="flex items-center space-x-4 mb-4">
                <div className="flex items-center space-x-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-5 w-5 ${
                        i < Math.floor(product.rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'
                      }`}
                    />
                  ))}
                  <span className="ml-2 font-medium">{product.rating}</span>
                  <span className="text-gray-500">({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})</span>
                </div>
              </div>

              <div className="flex items-center space-x-3 mb-6">
                <span className="text-3xl font-bold text-[#2d5016]">${product.price}</span>
                {product.originalPrice && (
                  <span className="text-xl text-gray-500 line-through">${product.originalPrice}</span>
                )}
                {product.originalPrice && (
                  <Badge variant="destructive">
                    {Math.round((1 - product.price / product.originalPrice) * 100)}% OFF
                  </Badge>
                )}
              </div>
            </div>

            {/* Seller Info */}
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center space-x-2">
                      <h3 className="font-semibold">{product.seller}</h3>
                      <Shield className="h-4 w-4 text-green-500" />
                    </div>
                    <p className="text-sm text-gray-600">{product.location}</p>
                    <div className="flex items-center space-x-4 mt-1">
                      <div className="flex items-center space-x-1">
                        <Star className="h-4 w-4 text-yellow-400 fill-current" />
                        <span className="text-sm">{product.rating}</span>
                      </div>
                      <span className="text-sm text-gray-500">{product.location}</span>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">
                    Visit Store
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Quantity and Add to Cart */}
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <span className="font-medium">Quantity:</span>
                <div className="flex items-center border border-gray-300 rounded-lg">
                  <button
                    onClick={decreaseQuantity}
                    disabled={quantity <= 1}
                    className="p-2 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="px-4 py-2 border-x border-gray-300">{quantity}</span>
                  <button
                    onClick={increaseQuantity}
                    disabled={quantity >= product.stockCount}
                    className="p-2 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <span className="text-sm text-gray-500">
                  ({product.stockCount} in stock)
                </span>
              </div>

              <div className="flex space-x-4">
                <Button
                  size="lg"
                  className="flex-1 bg-[#2d5016] hover:bg-[#1f3810] text-white"
                  onClick={handleAddToCart}
                >
                  <ShoppingCart className="h-5 w-5 mr-2" />
                  Add to Cart
                </Button>
                <Button variant="outline" size="lg">
                  <Share2 className="h-5 w-5" />
                </Button>
              </div>
            </div>

            {/* Shipping Info */}
            <Card>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center space-x-3">
                  <Truck className="h-5 w-5 text-[#2d5016]" />
                  <div>
                    <p className="font-medium">Free Shipping</p>
                    <p className="text-sm text-gray-600">
                      Delivery in 7-14 business days worldwide
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <RotateCcw className="h-5 w-5 text-[#2d5016]" />
                  <div>
                    <p className="font-medium">30-Day Returns</p>
                    <p className="text-sm text-gray-600">Free returns on all orders</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Shield className="h-5 w-5 text-[#2d5016]" />
                  <div>
                    <p className="font-medium">Secure Payment</p>
                    <p className="text-sm text-gray-600">Your payment information is safe</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Product Details Tabs */}
        <Card className="mb-12">
          <CardContent className="p-6">
            <Tabs defaultValue="description">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="description">Description</TabsTrigger>
                <TabsTrigger value="reviews">Reviews ({reviews.length})</TabsTrigger>
                <TabsTrigger value="shipping">Shipping & Returns</TabsTrigger>
              </TabsList>
              
              <TabsContent value="description" className="mt-6 space-y-4">
                <p className="text-gray-700 leading-relaxed">{product.description}</p>
                {product.features && product.features.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-3">Key Features:</h3>
                    <ul className="space-y-2">
                      {product.features.map((feature: string, index: number) => (
                        <li key={index} className="flex items-start space-x-2">
                          <span className="w-1.5 h-1.5 bg-[#2d5016] rounded-full mt-2 flex-shrink-0" />
                          <span className="text-gray-700">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </TabsContent>
              
              <TabsContent value="reviews" className="mt-6 space-y-6">
                {reviewsLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#2d5016] mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading reviews...</p>
                  </div>
                ) : reviews.length === 0 ? (
                  <div className="text-center py-12">
                    <Star className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="font-semibold mb-2">No reviews yet</h3>
                    <p className="text-gray-600">Be the first to review this product!</p>
                  </div>
                ) : (
                  reviews.map((review) => (
                    <div key={review.id} className="border-b border-gray-200 pb-6 last:border-b-0">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <div className="flex items-center space-x-2 mb-1">
                            <span className="font-medium">
                              {review.users?.first_name && review.users?.last_name 
                                ? `${review.users.first_name} ${review.users.last_name}` 
                                : review.users?.email || 'Anonymous'}
                            </span>
                            <Badge variant="secondary" className="text-xs">Verified Purchase</Badge>
                          </div>
                          <div className="flex items-center space-x-2">
                            <div className="flex space-x-1">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`h-4 w-4 ${
                                    i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="text-sm text-gray-500">
                              {new Date(review.created_at).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                      <p className="text-gray-700">{review.comment}</p>
                    </div>
                  ))
                )}
                {user && (
                  <div className="mt-8">
                    <h3 className="font-semibold mb-3">Submit a Review</h3>
                    <div className="flex items-center space-x-4 mb-4">
                      <span className="text-sm text-gray-600">Your Rating:</span>
                      <div className="flex space-x-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-7 w-7 cursor-pointer transition-all hover:scale-110 ${
                              i < newReview.rating ? 'text-yellow-400 fill-current' : 'text-gray-300 hover:text-yellow-200'
                            }`}
                            onClick={() => {
                              setNewReview({ ...newReview, rating: i + 1 });
                              console.log('⭐ Rating set to:', i + 1);
                            }}
                          />
                        ))}
                      </div>
                      <span className="text-sm font-medium text-[#2d5016]">{newReview.rating}/5</span>
                    </div>
                    <Textarea
                      value={newReview.comment}
                      onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                      placeholder="Write your review here..."
                      className="w-full h-24"
                    />
                    <Button
                      size="sm"
                      className="mt-4 bg-[#2d5016] hover:bg-[#1f3810] text-white"
                      onClick={handleReviewSubmit}
                      disabled={submittingReview}
                    >
                      {submittingReview ? 'Submitting...' : 'Submit Review'}
                    </Button>
                  </div>
                )}
              </TabsContent>
              
              <TabsContent value="shipping" className="mt-6 space-y-4">
                <div>
                  <h3 className="font-semibold mb-3">Shipping Information</h3>
                  <p className="text-gray-700 mb-2">
                    We offer worldwide shipping to over 150 countries. Orders are typically processed within 1-2 business days.
                  </p>
                  <ul className="space-y-1 text-gray-700">
                    <li>• Standard shipping: 7-14 business days</li>
                    <li>• Express shipping: 3-7 business days (additional cost)</li>
                    <li>• Free shipping on orders over $75</li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold mb-3">Returns & Exchanges</h3>
                  <p className="text-gray-700">
                    We accept returns within 30 days of delivery. Items must be in original condition with tags attached.
                    Return shipping is free for defective items or our mistakes.
                  </p>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Related Products */}
        <div>
          <h2 className="text-2xl font-bold text-[#2d5016] mb-6">Related Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((relatedProduct) => (
              <Card key={relatedProduct.id} className="group hover:shadow-lg transition-shadow cursor-pointer">
                <div className="h-48 overflow-hidden rounded-t-lg">
                  <ImageWithFallback
                    src={relatedProduct.image}
                    alt={relatedProduct.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <CardContent className="p-4">
                  <h3 className="font-semibold mb-2">{relatedProduct.name}</h3>
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-bold text-[#2d5016]">${relatedProduct.price}</span>
                    <div className="flex items-center space-x-1">
                      <Star className="h-4 w-4 text-yellow-400 fill-current" />
                      <span className="text-sm">{relatedProduct.rating}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
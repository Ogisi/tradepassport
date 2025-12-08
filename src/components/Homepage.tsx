import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Star, Shield, Truck, Globe, ArrowRight, ShoppingCart, Heart, BookOpen } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useCart } from '../lib/CartContext';

interface HomepageProps {
  onPageChange: (page: string) => void;
}

export function Homepage({ onPageChange }: HomepageProps) {
  const { addToCart } = useCart();
  const [currentSlide, setCurrentSlide] = useState(0);

  // Auto-rotate slider every 5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  const handleAddToCart = async (productId: string) => {
    try {
      await addToCart(productId, 1);
      // Toast notification is handled in CartContext
    } catch (error) {
      console.error('Failed to add to cart:', error);
    }
  };

  const heroSlides = [
    {
      title: "Discover Authentic African Craftsmanship",
      subtitle: "Connect with artisans and find unique handmade products from across Africa",
      image: "https://images.unsplash.com/photo-1758188408858-0f5389c35f50?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhZnJpY2FuJTIwdGV4dGlsZXMlMjBjb2xvcmZ1bCUyMHBhdHRlcm5zfGVufDF8fHx8MTc1OTM0Mzk1M3ww&ixlib=rb-4.1.0&q=80&w=1080",
      ctaText: "Shop Textiles"
    },
    {
      title: "Premium African Cash Crops",
      subtitle: "Source directly from farms - cocoa, coffee, cashews, and other quality agricultural products",
      image: "https://images.unsplash.com/photo-1579892876774-9ca92271193f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhZnJpY2FuJTIwY29jb2ElMjBiZWFucyUyMGNvZmZlZXxlbnwxfHx8fDE3NTkzNDQ1NzR8MA&ixlib=rb-4.1.0&q=80&w=1080",
      ctaText: "Shop Cash Crops"
    },
    {
      title: "Support Local African Artisans",
      subtitle: "Every purchase empowers communities and preserves traditional crafts",
      image: "https://images.unsplash.com/photo-1630509866796-192affe5e971?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhZnJpY2FuJTIwYXJ0JTIwY3JhZnRzJTIwcG90dGVyeXxlbnwxfHx8fDE3NTkzNDM5NTN8MA&ixlib=rb-4.1.0&q=80&w=1080",
      ctaText: "Explore Art"
    },
    {
      title: "Authentic African Fashion",
      subtitle: "From traditional wear to contemporary designs inspired by African heritage",
      image: "https://images.unsplash.com/photo-1655682604613-5c59a1ddd45e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhZnJpY2FuJTIwZmFzaGlvbiUyMGNsb3RoaW5nJTIwdHJhZGl0aW9uYWx8ZW58MXx8fHwxNzU5MzQzOTU0fDA&ixlib=rb-4.1.0&q=80&w=1080",
      ctaText: "Shop Fashion"
    }
  ];

  const categories = [
    {
      name: "Fashion & Textiles",
      description: "Traditional and contemporary African clothing",
      image: "https://images.unsplash.com/photo-1758188408858-0f5389c35f50?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhZnJpY2FuJTIwdGV4dGlsZXMlMjBjb2xvcmZ1bCUyMHBhdHRlcm5zfGVufDF8fHx8MTc1OTM0Mzk1M3ww&ixlib=rb-4.1.0&q=80&w=1080",
      products: "1,200+ products"
    },
    {
      name: "Cash Crops",
      description: "Premium cocoa, coffee, cashews, and agricultural products",
      image: "https://images.unsplash.com/photo-1579892876774-9ca92271193f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhZnJpY2FuJTIwY29jb2ElMjBiZWFucyUyMGNvZmZlZXxlbnwxfHx8fDE3NTkzNDQ1NzR8MA&ixlib=rb-4.1.0&q=80&w=1080",
      products: "580+ products"
    },
    {
      name: "Art & Crafts",
      description: "Handmade pottery, sculptures, and artwork",
      image: "https://images.unsplash.com/photo-1630509866796-192affe5e971?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhZnJpY2FuJTIwYXJ0JTIwY3JhZnRzJTIwcG90dGVyeXxlbnwxfHx8fDE3NTkzNDM5NTN8MA&ixlib=rb-4.1.0&q=80&w=1080",
      products: "850+ products"
    },
    {
      name: "Jewelry & Accessories",
      description: "Beautiful handcrafted jewelry and accessories",
      image: "https://images.unsplash.com/photo-1757140447779-9cffcc270104?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhZnJpY2FuJTIwamV3ZWxyeSUyMGFjY2Vzc29yaWVzfGVufDF8fHx8MTc1OTI3MzQxNXww&ixlib=rb-4.1.0&q=80&w=1080",
      products: "650+ products"
    },
    {
      name: "Food & Spices",
      description: "Authentic African spices and specialty foods",
      image: "https://images.unsplash.com/photo-1637525629971-5953386249ec?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhZnJpY2FuJTIwZm9vZCUyMHNwaWNlcyUyMG1hcmtldHxlbnwxfHx8fDE3NTkzNDM5NTR8MA&ixlib=rb-4.1.0&q=80&w=1080",
      products: "400+ products"
    }
  ];

  const popularProducts = [
    {
      id: '1',
      name: 'Handwoven Kente Cloth',
      price: 89.99,
      originalPrice: 120.00,
      rating: 4.8,
      reviews: 124,
      image: 'https://images.unsplash.com/photo-1758188408858-0f5389c35f50?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhZnJpY2FuJTIwdGV4dGlsZXMlMjBjb2xvcmZ1bCUyMHBhdHRlcm5zfGVufDF8fHx8MTc1OTM0Mzk1M3ww&ixlib=rb-4.1.0&q=80&w=1080',
      seller: 'Kwame Textiles',
      location: 'Ghana',
      category: 'Fashion',
      badge: 'Best Seller'
    },
    {
      id: '2',
      name: 'Premium Cocoa Beans',
      price: 95.00,
      rating: 4.9,
      reviews: 234,
      image: 'https://images.unsplash.com/photo-1579892876774-9ca92271193f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhZnJpY2FuJTIwY29jb2ElMjBiZWFucyUyMGNvZmZlZXxlbnwxfHx8fDE3NTkzNDQ1NzR8MA&ixlib=rb-4.1.0&q=80&w=1080',
      seller: 'Golden Coast Farms',
      location: 'Ivory Coast',
      category: 'Cash Crops',
      badge: 'Trending'
    },
    {
      id: '3',
      name: 'Beaded Jewelry Collection',
      price: 45.00,
      rating: 4.7,
      reviews: 156,
      image: 'https://images.unsplash.com/photo-1757140447779-9cffcc270104?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhZnJpY2FuJTIwamV3ZWxyeSUyMGFjY2Vzc29yaWVzfGVufDF8fHx8MTc1OTI3MzQxNXww&ixlib=rb-4.1.0&q=80&w=1080',
      seller: 'Amara Designs',
      location: 'Kenya',
      category: 'Jewelry',
      badge: 'Popular'
    },
    {
      id: '4',
      name: 'Traditional Ankara Dress',
      price: 78.00,
      rating: 4.9,
      reviews: 67,
      image: 'https://images.unsplash.com/photo-1655682604613-5c59a1ddd45e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhZnJpY2FuJTIwZmFzaGlvbiUyMGNsb3RoaW5nJTIwdHJhZGl0aW9uYWx8ZW58MXx8fHwxNzU5MzQzOTU0fDA&ixlib=rb-4.1.0&q=80&w=1080',
      seller: 'Fatima Fashion',
      location: 'Senegal',
      category: 'Fashion',
      badge: 'Hot'
    }
  ];

  const promotedProducts = [
    {
      id: 'promo1',
      name: 'Raw Cashew Nuts - Premium Grade',
      price: 42.00,
      originalPrice: 58.00,
      rating: 4.8,
      reviews: 167,
      image: 'https://images.unsplash.com/photo-1609501676725-7186f34e4ab1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjYXNoZXclMjBudXRzJTIwcmF3JTIwYWZyaWNhbnxlbnwxfHx8fDE3NTkzNDQ1NzR8MA&ixlib=rb-4.1.0&q=80&w=1080',
      seller: 'Bissau Nuts Co.',
      location: 'Guinea-Bissau',
      category: 'Cash Crops',
      discount: '28% OFF',
      endDate: '2024-02-28'
    },
    {
      id: 'promo2',
      name: 'African Spice Blend Set',
      price: 32.00,
      originalPrice: 45.00,
      rating: 4.6,
      reviews: 203,
      image: 'https://images.unsplash.com/photo-1637525629971-5953386249ec?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhZnJpY2FuJTIwZm9vZCUyMHNwaWNlcyUyMG1hcmtldHxlbnwxfHx8fDE3NTkzNDM5NTR8MA&ixlib=rb-4.1.0&q=80&w=1080',
      seller: 'Spice Markets Ltd',
      location: 'Morocco',
      category: 'Food',
      discount: '29% OFF',
      endDate: '2024-02-25'
    },
    {
      id: 'promo3',
      name: 'Terracotta Pottery Set',
      price: 65.00,
      originalPrice: 85.00,
      rating: 4.9,
      reviews: 89,
      image: 'https://images.unsplash.com/photo-1630509866796-192affe5e971?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhZnJpY2FuJTIwYXJ0JTIwY3JhZnRzJTIwcG90dGVyeXxlbnwxfHx8fDE3NTkzNDM5NTN8MA&ixlib=rb-4.1.0&q=80&w=1080',
      seller: 'Adaora Crafts',
      location: 'Nigeria',
      category: 'Art',
      discount: '24% OFF',
      endDate: '2024-03-01'
    }
  ];

  const testimonials = [
    {
      name: "Sarah Johnson",
      location: "New York, USA",
      rating: 5,
      text: "The quality of the textiles I ordered was incredible. You can feel the craftsmanship in every thread.",
      image: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150"
    },
    {
      name: "Michael Chen",
      location: "London, UK",
      rating: 5,
      text: "TradePassport has connected me with amazing African artisans. The shipping was fast and secure.",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150"
    },
    {
      name: "Emma Thompson",
      location: "Toronto, Canada",
      rating: 5,
      text: "I love supporting African businesses through this platform. The products are authentic and beautiful.",
      image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150"
    }
  ];

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[600px] overflow-hidden bg-gradient-to-r from-[#2d5016] to-[#1f3810]">
        <div className="absolute inset-0 bg-black bg-opacity-40" />
        <div className="absolute inset-0">
          <ImageWithFallback
            src={heroSlides[currentSlide].image}
            alt="Hero background"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-black/30" />
        </div>
        
        <div className="relative z-10 container mx-auto px-4 h-full flex items-center">
          <div className="max-w-2xl text-white">
            <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
              {heroSlides[currentSlide].title}
            </h1>
            <p className="text-xl mb-8 text-gray-200">
              {heroSlides[currentSlide].subtitle}
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                size="lg"
                className="bg-[#d2691e] hover:bg-[#b8591a] text-white px-8"
                onClick={() => onPageChange('sell')}
              >
                Start Selling
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button
                size="lg"
                className="bg-white text-[#2d5016] hover:bg-gray-100 px-8"
                onClick={() => onPageChange('products')}
              >
                Explore Products
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="border-white text-white hover:bg-white hover:text-[#2d5016] px-6"
                onClick={() => onPageChange('digital-products')}
              >
                <BookOpen className="mr-2 h-5 w-5" />
                Digital Products
              </Button>
            </div>
          </div>
        </div>

        {/* Carousel Controls */}
        <button
          onClick={prevSlide}
          className="absolute left-4 top-1/2 transform -translate-y-1/2 z-20 bg-white/20 hover:bg-white/30 text-white p-2 rounded-full transition-colors"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-4 top-1/2 transform -translate-y-1/2 z-20 bg-white/20 hover:bg-white/30 text-white p-2 rounded-full transition-colors"
        >
          <ChevronRight className="h-6 w-6" />
        </button>

        {/* Slide Indicators */}
        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-20 flex space-x-2">
          {heroSlides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-3 h-3 rounded-full transition-colors ${
                index === currentSlide ? 'bg-white' : 'bg-white/50'
              }`}
            />
          ))}
        </div>
      </section>

      {/* Trusted Partners */}
      <section className="py-12 bg-white border-y border-gray-200">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Trusted Partners</h2>
            <p className="text-gray-600">We support payments in Naira, Cedis, USD, and major currencies worldwide</p>
          </div>
          <div className="flex flex-wrap justify-center items-center gap-8 md:gap-12">
            <div className="flex items-center space-x-2">
              <div className="w-32 h-16 flex items-center justify-center bg-gray-50 rounded-lg p-3">
                <span className="text-2xl font-bold text-[#ff9933]">Flutterwave</span>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-32 h-16 flex items-center justify-center bg-gray-50 rounded-lg p-3">
                <span className="text-2xl font-bold text-[#d74c26]">Payoneer</span>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-32 h-16 flex items-center justify-center bg-gray-50 rounded-lg p-3">
                <span className="text-2xl font-bold text-[#ffcc00]">DHL</span>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-32 h-16 flex items-center justify-center bg-gray-50 rounded-lg p-3">
                <span className="text-2xl font-bold text-[#351c15]">UPS</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Badges */}
      <section className="py-16 bg-[#f5f3f0]">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="text-center">
              <Shield className="h-12 w-12 text-[#2d5016] mx-auto mb-4" />
              <h3 className="font-semibold mb-2">Secure Payments</h3>
              <p className="text-gray-600">Powered by Flutterwave & Payoneer</p>
            </div>
            <div className="text-center">
              <Truck className="h-12 w-12 text-[#2d5016] mx-auto mb-4" />
              <h3 className="font-semibold mb-2">Global Shipping</h3>
              <p className="text-gray-600">Fast delivery via DHL & UPS</p>
            </div>
            <div className="text-center">
              <Globe className="h-12 w-12 text-[#2d5016] mx-auto mb-4" />
              <h3 className="font-semibold mb-2">Authentic Products</h3>
              <p className="text-gray-600">Verified African artisans and sellers</p>
            </div>
            <div className="text-center">
              <Star className="h-12 w-12 text-[#2d5016] mx-auto mb-4" />
              <h3 className="font-semibold mb-2">Quality Guaranteed</h3>
              <p className="text-gray-600">Handpicked products with quality assurance</p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-[#2d5016] mb-4">Shop by Category</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Discover authentic African products across various categories
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((category, index) => (
              <Card
                key={index}
                className="group cursor-pointer hover:shadow-lg transition-shadow duration-300"
                onClick={() => onPageChange('products')}
              >
                <div className="relative h-48 overflow-hidden rounded-t-lg">
                  <ImageWithFallback
                    src={category.image}
                    alt={category.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <CardContent className="p-6">
                  <h3 className="font-semibold text-lg mb-2">{category.name}</h3>
                  <p className="text-gray-600 mb-3">{category.description}</p>
                  <p className="text-sm text-[#d2691e] font-medium">{category.products}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Products Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-[#2d5016] mb-4">Popular Products</h2>
            <p className="text-xl text-gray-600">Trending items loved by our community</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {popularProducts.map((product) => (
              <Card
                key={product.id}
                className="group cursor-pointer hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
                onClick={() => onPageChange('product-detail', product.id)}
              >
                <div className="relative h-64 overflow-hidden rounded-t-lg">
                  <ImageWithFallback
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <Badge className="absolute top-3 left-3 bg-[#d2691e] text-white">
                    {product.badge}
                  </Badge>
                  <button className="absolute top-3 right-3 p-2 bg-white/80 rounded-full hover:bg-white transition-colors">
                    <Heart className="h-4 w-4 text-gray-600" />
                  </button>
                </div>
                <CardContent className="p-4">
                  <h3 className="font-semibold text-lg mb-2 line-clamp-2">{product.name}</h3>
                  <p className="text-sm text-gray-600 mb-2">by {product.seller}</p>
                  <p className="text-xs text-gray-500 mb-3">{product.location}</p>
                  
                  <div className="flex items-center space-x-1 mb-3">
                    <div className="flex">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < Math.floor(product.rating)
                              ? 'text-yellow-400 fill-current'
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-sm text-gray-600">
                      {product.rating} ({product.reviews})
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="text-lg font-bold text-[#2d5016]">
                        ${product.price.toFixed(2)}
                      </span>
                      {product.originalPrice && (
                        <span className="text-sm text-gray-500 line-through">
                          ${product.originalPrice.toFixed(2)}
                        </span>
                      )}
                    </div>
                    <Button
                      size="sm"
                      className="bg-[#2d5016] hover:bg-[#1f3810] text-white"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAddToCart(product.id);
                      }}
                    >
                      <ShoppingCart className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center mt-12">
            <Button
              variant="outline"
              size="lg"
              onClick={() => onPageChange('products')}
              className="border-[#2d5016] text-[#2d5016] hover:bg-[#2d5016] hover:text-white"
            >
              View All Products
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* Promoted Products Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-[#2d5016] mb-4">Limited Time Offers</h2>
            <p className="text-xl text-gray-600">Exclusive deals on premium African products</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {promotedProducts.map((product) => (
              <Card
                key={product.id}
                className="group cursor-pointer hover:shadow-xl transition-all duration-300 hover:-translate-y-2 border-2 border-[#d2691e]"
                onClick={() => onPageChange('product-detail', product.id)}
              >
                <div className="relative h-64 overflow-hidden rounded-t-lg">
                  <ImageWithFallback
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <Badge className="absolute top-3 left-3 bg-red-500 text-white animate-pulse">
                    {product.discount}
                  </Badge>
                  <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm rounded-lg p-2">
                    <p className="text-xs font-medium text-gray-800">Ends:</p>
                    <p className="text-xs text-red-600">{product.endDate}</p>
                  </div>
                </div>
                <CardContent className="p-6">
                  <h3 className="font-semibold text-xl mb-2 line-clamp-2">{product.name}</h3>
                  <p className="text-sm text-gray-600 mb-2">by {product.seller}</p>
                  <p className="text-xs text-gray-500 mb-4">{product.location}</p>
                  
                  <div className="flex items-center space-x-1 mb-4">
                    <div className="flex">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < Math.floor(product.rating)
                              ? 'text-yellow-400 fill-current'
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-sm text-gray-600">
                      {product.rating} ({product.reviews} reviews)
                    </span>
                  </div>

                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-2">
                      <span className="text-2xl font-bold text-[#2d5016]">
                        ${product.price.toFixed(2)}
                      </span>
                      <span className="text-lg text-gray-500 line-through">
                        ${product.originalPrice.toFixed(2)}
                      </span>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-600">You save:</p>
                      <p className="text-lg font-bold text-green-600">
                        ${(product.originalPrice - product.price).toFixed(2)}
                      </p>
                    </div>
                  </div>

                  <Button
                    className="w-full bg-[#d2691e] hover:bg-[#b8541a] text-white"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAddToCart(product.id);
                    }}
                  >
                    <ShoppingCart className="h-4 w-4 mr-2" />
                    Add to Cart - Limited Time!
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center mt-12">
            <Button
              variant="outline"
              size="lg"
              onClick={() => onPageChange('products')}
              className="border-[#d2691e] text-[#d2691e] hover:bg-[#d2691e] hover:text-white"
            >
              View All Deals
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* Digital Products Section */}
      <section className="py-16 bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <Badge className="mb-4 bg-blue-600 text-white"><BookOpen className="h-3 w-3 mr-1 inline" />Digital Products</Badge>
            <h2 className="text-4xl font-bold text-[#2d5016] mb-4">Explore Digital Products & Services</h2>
            <p className="text-xl text-gray-600">Books, online courses, digital services & subscriptions</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card className="hover:shadow-lg transition-all cursor-pointer" onClick={() => onPageChange('digital-products')}>
              <CardContent className="p-6 text-center">
                <BookOpen className="h-12 w-12 text-[#2d5016] mx-auto mb-3" />
                <h3 className="font-semibold mb-2">Books & eBooks</h3>
                <p className="text-sm text-gray-600 mb-3">Fiction, non-fiction & more</p>
                <p className="text-2xl font-bold text-[#2d5016]">2,500+</p>
                <p className="text-xs text-gray-500">titles available</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-all cursor-pointer" onClick={() => onPageChange('digital-products')}>
              <CardContent className="p-6 text-center">
                <Globe className="h-12 w-12 text-blue-600 mx-auto mb-3" />
                <h3 className="font-semibold mb-2">Online Courses</h3>
                <p className="text-sm text-gray-600 mb-3">Learn new skills online</p>
                <p className="text-2xl font-bold text-blue-600">450+</p>
                <p className="text-xs text-gray-500">courses available</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-all cursor-pointer" onClick={() => onPageChange('digital-products')}>
              <CardContent className="p-6 text-center">
                <Shield className="h-12 w-12 text-purple-600 mx-auto mb-3" />
                <h3 className="font-semibold mb-2">Digital Services</h3>
                <p className="text-sm text-gray-600 mb-3">Design, writing & more</p>
                <p className="text-2xl font-bold text-purple-600">800+</p>
                <p className="text-xs text-gray-500">services offered</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-all cursor-pointer" onClick={() => onPageChange('digital-products')}>
              <CardContent className="p-6 text-center">
                <Truck className="h-12 w-12 text-orange-600 mx-auto mb-3" />
                <h3 className="font-semibold mb-2">Subscriptions</h3>
                <p className="text-sm text-gray-600 mb-3">Recurring digital access</p>
                <p className="text-2xl font-bold text-orange-600">120+</p>
                <p className="text-xs text-gray-500">subscription plans</p>
              </CardContent>
            </Card>
          </div>

          <div className="text-center">
            <Button
              size="lg"
              onClick={() => onPageChange('digital-products')}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              Browse Digital Marketplace
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-[#2d5016] mb-4">What Our Customers Say</h2>
            <p className="text-xl text-gray-600">Real reviews from satisfied customers worldwide</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="text-center p-6">
                <CardContent className="space-y-4">
                  <div className="flex justify-center">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="h-5 w-5 text-yellow-400 fill-current" />
                    ))}
                  </div>
                  <p className="text-gray-600 italic">"{testimonial.text}"</p>
                  <div className="space-y-2">
                    <ImageWithFallback
                      src={testimonial.image}
                      alt={testimonial.name}
                      className="w-16 h-16 rounded-full mx-auto object-cover"
                    />
                    <div>
                      <p className="font-semibold">{testimonial.name}</p>
                      <p className="text-sm text-gray-500">{testimonial.location}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-16 bg-gradient-to-r from-[#2d5016] to-[#1f3810] text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-4">Ready to Start Selling?</h2>
          <p className="text-xl mb-8 text-gray-200 max-w-2xl mx-auto">
            Join thousands of African entrepreneurs selling their products to global customers
          </p>
          <Button
            size="lg"
            className="bg-[#d2691e] hover:bg-[#b8591a] text-white px-8"
            onClick={() => onPageChange('dashboard')}
          >
            Start Selling Today
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </section>
    </div>
  );
}
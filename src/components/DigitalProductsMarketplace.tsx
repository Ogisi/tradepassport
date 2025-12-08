import React, { useState, useEffect } from 'react';
import { 
  Book, 
  Search, 
  Filter, 
  Download, 
  ShoppingCart, 
  Heart, 
  Star, 
  BookOpen, 
  Sparkles, 
  ArrowLeft, 
  Video, 
  Headphones, 
  Link as LinkIcon, 
  GraduationCap, 
  Briefcase, 
  Zap,
  FileText,
  Play,
  Code,
  Palette,
  Repeat,
  Clock,
  Users,
  Award
} from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useCart } from '../lib/CartContext';
import { toast } from 'sonner@2.0.3';

interface DigitalProductsMarketplaceProps {
  onPageChange: (page: string, productId?: string) => void;
}

export function DigitalProductsMarketplace({ onPageChange }: DigitalProductsMarketplaceProps) {
  const { addToCart } = useCart();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedPriceRange, setSelectedPriceRange] = useState('all');
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');

  // Fetch digital products from backend
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { supabase } = await import('../lib/supabaseClient');
        
        // Fetch published digital products
        const { data, error } = await supabase
          .from('digital_products')
          .select('*')
          .eq('status', 'approved')
          .order('created_at', { ascending: false });

        if (error) {
          console.error('❌ Error fetching digital products:', error);
          setProducts([]);
        } else {
          console.log('✅ Loaded digital products from database:', data?.length || 0);
          console.log('✅ Raw data:', data);
          
          if (!data || data.length === 0) {
            console.log('⚠️ No approved digital products found in database');
            setProducts([]);
            return;
          }
          
          // Transform the data to match the expected format
          const transformedProducts = (data || []).map((product: any) => ({
            id: product.id,
            type: product.product_type,
            productType: product.product_type,
            title: product.title,
            author: product.author,
            category: product.category,
            format: product.format,
            price: product.price,
            ebookPrice: product.ebook_price,
            rating: product.rating || 0,
            reviews: product.reviews_count || 0,
            cover: product.cover_image,
            description: product.description,
            seller: product.author || 'Unknown Publisher',
            bestseller: product.is_bestseller || false,
            downloadCount: product.download_count || 0,
            // Course-specific
            duration: product.duration,
            lessons: product.lessons,
            level: product.level,
            // Service-specific
            deliveryTime: product.delivery_time,
            revisions: product.revisions,
            // Subscription-specific
            billingCycle: product.billing_cycle,
            downloads: product.download_limit,
          }));
          console.log('✅ Transformed products:', transformedProducts);
          setProducts(transformedProducts.length > 0 ? transformedProducts : []);
        }
      } catch (error) {
        console.error('❌ Exception fetching digital products:', error);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const getMockProducts = () => [
    // Books
    {
      id: 'book-1',
      type: 'book',
      productType: 'book',
      title: 'Things Fall Apart',
      author: 'Chinua Achebe',
      category: 'Fiction',
      format: 'Both',
      price: 15.99,
      ebookPrice: 9.99,
      rating: 4.8,
      reviews: 2847,
      cover: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400',
      description: 'A masterpiece that has inspired generations of readers in Africa and around the world.',
      seller: 'African Literary Press',
      bestseller: true,
      downloadCount: 5420
    },
    {
      id: 'book-2',
      type: 'book',
      productType: 'book',
      title: 'Digital Marketing Mastery',
      author: 'Sarah Johnson',
      category: 'Business',
      format: 'eBook',
      ebookPrice: 24.99,
      rating: 4.9,
      reviews: 1234,
      cover: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400',
      description: 'Complete guide to modern digital marketing strategies and tactics.',
      seller: 'Business Books International',
      bestseller: true,
      downloadCount: 3200
    },
    // Online Courses
    {
      id: 'course-1',
      type: 'course',
      title: 'Complete Web Development Bootcamp',
      author: 'John Anderson',
      category: 'Programming',
      price: 49.99,
      rating: 4.9,
      reviews: 8945,
      cover: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400',
      description: 'Learn HTML, CSS, JavaScript, React, Node.js and build real-world projects.',
      seller: 'TechEdu Academy',
      bestseller: true,
      duration: '42 hours',
      lessons: 156,
      students: 24567,
      level: 'Beginner to Advanced'
    },
    {
      id: 'course-2',
      type: 'course',
      title: 'African Art & Design Fundamentals',
      author: 'Amara Okafor',
      category: 'Design',
      price: 39.99,
      rating: 4.8,
      reviews: 1456,
      cover: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=400',
      description: 'Explore traditional and contemporary African art, patterns, and design principles.',
      seller: 'Creative Arts Africa',
      duration: '18 hours',
      lessons: 64,
      students: 5678,
      level: 'All Levels'
    },
    {
      id: 'course-3',
      type: 'course',
      title: 'Data Science & Machine Learning',
      author: 'Dr. Michael Chen',
      category: 'Data Science',
      price: 79.99,
      rating: 4.9,
      reviews: 6234,
      cover: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400',
      description: 'Master Python, pandas, scikit-learn, and deep learning frameworks.',
      seller: 'Data Science Pro',
      bestseller: true,
      duration: '65 hours',
      lessons: 234,
      students: 15890,
      level: 'Intermediate to Advanced'
    },
    // Digital Services
    {
      id: 'service-1',
      type: 'service',
      title: 'Professional Logo Design',
      author: 'Creative Studio Africa',
      category: 'Design',
      price: 150.00,
      rating: 4.9,
      reviews: 567,
      cover: 'https://images.unsplash.com/photo-1626785774573-4b799315345d?w=400',
      description: 'Custom logo design with unlimited revisions and source files included.',
      seller: 'Creative Studio Africa',
      deliveryTime: '3-5 days',
      revisions: 'Unlimited'
    },
    {
      id: 'service-2',
      type: 'service',
      title: 'Content Writing & SEO',
      author: 'WriteWell Agency',
      category: 'Writing',
      price: 200.00,
      rating: 4.8,
      reviews: 892,
      cover: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=400',
      description: 'Professional SEO-optimized content writing for blogs, websites, and marketing.',
      seller: 'WriteWell Agency',
      deliveryTime: '5-7 days',
      revisions: '3 revisions'
    },
    {
      id: 'service-3',
      type: 'service',
      title: 'Business Consulting Session',
      author: 'African Business Advisors',
      category: 'Consulting',
      price: 300.00,
      rating: 5.0,
      reviews: 234,
      cover: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=400',
      description: '1-hour strategic business consulting session with actionable insights.',
      seller: 'African Business Advisors',
      deliveryTime: 'Flexible scheduling',
      revisions: 'N/A'
    },
    // Subscriptions
    {
      id: 'sub-1',
      type: 'subscription',
      title: 'Premium Stock Photos Library',
      author: 'AfriStock Photos',
      category: 'Photography',
      price: 29.99,
      billingCycle: 'monthly',
      rating: 4.7,
      reviews: 1234,
      cover: 'https://images.unsplash.com/photo-1452587925148-ce544e77e70d?w=400',
      description: 'Unlimited downloads of high-quality African-themed stock photos.',
      seller: 'AfriStock Photos',
      downloads: 'Unlimited',
      assets: '50,000+ photos'
    },
    {
      id: 'sub-2',
      type: 'subscription',
      title: 'UI Design Templates',
      author: 'DesignHub Pro',
      category: 'Design',
      price: 39.99,
      billingCycle: 'monthly',
      rating: 4.9,
      reviews: 3456,
      cover: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=400',
      description: 'Access to premium UI/UX templates, components, and design systems.',
      seller: 'DesignHub Pro',
      bestseller: true,
      downloads: 'Unlimited',
      assets: '1,000+ templates'
    }
  ];

  const categories = {
    all: 'All Categories',
    book: { Fiction: 'Fiction', 'Non-Fiction': 'Non-Fiction', Business: 'Business', Biography: 'Biography', Poetry: 'Poetry' },
    course: { Programming: 'Programming', Design: 'Design', Business: 'Business', Marketing: 'Marketing', 'Data Science': 'Data Science' },
    service: { Design: 'Design', Writing: 'Writing', Programming: 'Programming', Consulting: 'Consulting', Marketing: 'Marketing' },
    subscription: { Photography: 'Photography', Design: 'Design', Templates: 'Templates', Music: 'Music', Fonts: 'Fonts' }
  };

  const filteredProducts = products.filter(product => {
    if (searchQuery && !product.title.toLowerCase().includes(searchQuery.toLowerCase()) && 
        !product.author.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    if (activeTab !== 'all' && product.type !== activeTab) return false;
    if (selectedCategory !== 'all' && product.category !== selectedCategory) return false;
    
    // Price range filter
    if (selectedPriceRange !== 'all') {
      const price = product.price || product.ebookPrice || 0;
      if (selectedPriceRange === 'under25' && price >= 25) return false;
      if (selectedPriceRange === '25to50' && (price < 25 || price > 50)) return false;
      if (selectedPriceRange === '50to100' && (price < 50 || price > 100)) return false;
      if (selectedPriceRange === 'over100' && price <= 100) return false;
    }
    
    return true;
  });

  const handleAddToCart = (product: any) => {
    const cartItem = {
      id: product.id,
      productId: product.id,
      quantity: 1,
      product: {
        id: product.id,
        name: product.title,
        price: product.price || product.ebookPrice,
        image: product.cover,
        seller: product.seller,
        category: 'Digital Products',
        type: product.type
      }
    };

    // Pass 'digital' as the product type to the cart
    addToCart(cartItem.productId, cartItem.quantity, 'digital');
    toast.success(`${product.title} added to cart`);
  };

  const getProductIcon = (type: string) => {
    switch (type) {
      case 'book': return BookOpen;
      case 'course': return GraduationCap;
      case 'service': return Briefcase;
      case 'subscription': return Repeat;
      default: return FileText;
    }
  };

  const renderProductCard = (product: any) => {
    const ProductIcon = getProductIcon(product.type);
    
    return (
      <Card key={product.id} className="hover:shadow-lg transition-shadow group cursor-pointer" onClick={() => onPageChange('digital-product-detail', product.id)}>
        <CardContent className="p-0">
          {/* Product Cover */}
          <div className="relative aspect-[4/3] overflow-hidden rounded-t-lg">
            <ImageWithFallback
              src={product.cover}
              alt={product.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            {product.bestseller && (
              <Badge className="absolute top-2 right-2 bg-[#d2691e] text-white">
                Bestseller
              </Badge>
            )}
            <Badge className="absolute top-2 left-2 bg-blue-600 text-white">
              <ProductIcon className="h-3 w-3 mr-1" />
              {product.type}
            </Badge>
          </div>

          {/* Product Info */}
          <div className="p-4">
            <h3 className="font-semibold text-lg mb-1 line-clamp-1">{product.title}</h3>
            <p className="text-sm text-gray-600 mb-2">by {product.author}</p>
            
            <div className="flex items-center space-x-1 mb-2">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-3 w-3 ${i < Math.floor(product.rating) ? 'fill-[#d2691e] text-[#d2691e]' : 'text-gray-300'}`}
                  />
                ))}
              </div>
              <span className="text-xs text-gray-500">({product.reviews})</span>
            </div>

            <div className="flex items-center space-x-2 mb-3">
              <Badge variant="outline" className="text-xs">{product.category}</Badge>
              {product.level && <Badge variant="outline" className="text-xs">{product.level}</Badge>}
            </div>

            <p className="text-sm text-gray-600 mb-3 line-clamp-2">{product.description}</p>

            {/* Type-specific info */}
            {product.type === 'course' && (
              <div className="flex items-center gap-3 mb-3 text-xs text-gray-600">
                <span className="flex items-center"><Clock className="h-3 w-3 mr-1" />{product.duration}</span>
                <span className="flex items-center"><Video className="h-3 w-3 mr-1" />{product.lessons} lessons</span>
                <span className="flex items-center"><Users className="h-3 w-3 mr-1" />{product.students}</span>
              </div>
            )}

            {product.type === 'service' && (
              <div className="flex items-center gap-3 mb-3 text-xs text-gray-600">
                <span className="flex items-center"><Clock className="h-3 w-3 mr-1" />{product.deliveryTime}</span>
                <span className="flex items-center"><Repeat className="h-3 w-3 mr-1" />{product.revisions}</span>
              </div>
            )}

            {product.type === 'subscription' && (
              <div className="flex items-center gap-3 mb-3 text-xs text-gray-600">
                <span className="flex items-center"><Download className="h-3 w-3 mr-1" />{product.downloads}</span>
                <span className="flex items-center"><FileText className="h-3 w-3 mr-1" />{product.assets}</span>
              </div>
            )}

            {/* Pricing */}
            {product.format === 'Both' ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-500">Hardcopy</p>
                    <p className="font-semibold text-[#2d5016]">${product.price}</p>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => handleAddToCart(product)}
                    className="bg-[#2d5016] hover:bg-[#1f3810]"
                  >
                    <ShoppingCart className="h-3 w-3 mr-1" />
                    Add
                  </Button>
                </div>
                <div className="flex items-center justify-between pt-2 border-t">
                  <div>
                    <p className="text-xs text-gray-500">eBook</p>
                    <p className="font-semibold text-blue-600">${product.ebookPrice}</p>
                  </div>
                  <Button
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAddToCart({ ...product, price: product.ebookPrice });
                    }}
                    variant="outline"
                    className="border-blue-600 text-blue-600 hover:bg-blue-50"
                  >
                    <Download className="h-3 w-3 mr-1" />
                    Buy
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-[#2d5016]">
                    ${product.price || product.ebookPrice}
                    {product.billingCycle && <span className="text-xs text-gray-500">/{product.billingCycle}</span>}
                  </p>
                </div>
                <Button
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleAddToCart(product);
                  }}
                  className="bg-[#2d5016] hover:bg-[#1f3810]"
                >
                  {product.type === 'subscription' ? (
                    <>Subscribe</>
                  ) : product.type === 'service' ? (
                    <>Order Now</>
                  ) : product.type === 'course' ? (
                    <>Enroll</>
                  ) : (
                    <><Download className="h-3 w-3 mr-1" />Buy</>
                  )}
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-0">
      {/* Back to Marketplace Button */}
      <div className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 py-3">
          <Button
            variant="ghost"
            onClick={() => onPageChange('products')}
            className="text-[#2d5016] hover:bg-[#f5f3f0]"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Main Marketplace
          </Button>
        </div>
      </div>

      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#2d5016] to-[#1f3810] text-white">
        <div className="container mx-auto px-4 py-12 md:py-16">
          <div className="max-w-3xl">
            <div className="flex items-center space-x-2 mb-4">
              <Zap className="h-8 w-8 text-[#d2691e]" />
              <Badge className="bg-[#d2691e] text-white">Digital Products</Badge>
            </div>
            <h1 className="text-3xl md:text-5xl font-bold mb-4">
              Discover Digital Products & Services
            </h1>
            <p className="text-lg md:text-xl text-gray-200 mb-6">
              From eBooks and online courses to digital services and subscriptions. Everything you need in one marketplace.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button 
                onClick={() => onPageChange('publish-digital-product')}
                className="bg-[#d2691e] hover:bg-[#a0531a] text-white"
              >
                <Sparkles className="h-4 w-4 mr-2" />
                Sell Your Digital Product
              </Button>
              <Button 
                variant="outline" 
                className="bg-white text-[#2d5016] hover:bg-gray-100"
              >
                <Download className="h-4 w-4 mr-2" />
                Browse Digital Downloads
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Tabs for Product Types */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
          <TabsList className="grid w-full grid-cols-5 mb-6">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="book"><BookOpen className="h-4 w-4 mr-2" />Books</TabsTrigger>
            <TabsTrigger value="course"><GraduationCap className="h-4 w-4 mr-2" />Courses</TabsTrigger>
            <TabsTrigger value="service"><Briefcase className="h-4 w-4 mr-2" />Services</TabsTrigger>
            <TabsTrigger value="subscription"><Repeat className="h-4 w-4 mr-2" />Subscriptions</TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Search and Filters */}
        <Card className="mb-6">
          <CardContent className="p-4 md:p-6">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              {/* Search */}
              <div className="md:col-span-6">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search products..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 rounded-lg"
                  />
                </div>
              </div>

              {/* Category Filter */}
              <div className="md:col-span-3">
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="rounded-lg">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {activeTab === 'all' ? (
                      <>
                        <SelectItem value="Fiction">Fiction</SelectItem>
                        <SelectItem value="Programming">Programming</SelectItem>
                        <SelectItem value="Design">Design</SelectItem>
                        <SelectItem value="Business">Business</SelectItem>
                      </>
                    ) : activeTab === 'book' ? (
                      Object.entries(categories.book).map(([key, value]) => (
                        <SelectItem key={key} value={key}>{value}</SelectItem>
                      ))
                    ) : activeTab === 'course' ? (
                      Object.entries(categories.course).map(([key, value]) => (
                        <SelectItem key={key} value={key}>{value}</SelectItem>
                      ))
                    ) : activeTab === 'service' ? (
                      Object.entries(categories.service).map(([key, value]) => (
                        <SelectItem key={key} value={key}>{value}</SelectItem>
                      ))
                    ) : (
                      Object.entries(categories.subscription).map(([key, value]) => (
                        <SelectItem key={key} value={key}>{value}</SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>

              {/* Price Range Filter */}
              <div className="md:col-span-3">
                <Select value={selectedPriceRange} onValueChange={setSelectedPriceRange}>
                  <SelectTrigger className="rounded-lg">
                    <SelectValue placeholder="Price Range" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Prices</SelectItem>
                    <SelectItem value="under25">Under $25</SelectItem>
                    <SelectItem value="25to50">$25 - $50</SelectItem>
                    <SelectItem value="50to100">$50 - $100</SelectItem>
                    <SelectItem value="over100">Over $100</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Results */}
        <div className="mb-4 flex items-center justify-between">
          <p className="text-gray-600">
            {filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'} found
          </p>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2d5016] mx-auto mb-4"></div>
            <p className="text-gray-600">Loading products...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No products found</h3>
              <p className="text-gray-600 mb-6">Try adjusting your filters or search query</p>
              <Button onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setSelectedPriceRange('all');
                setActiveTab('all');
              }} className="bg-[#2d5016] hover:bg-[#1f3810]">
                Clear Filters
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map(renderProductCard)}
          </div>
        )}

        {/* CTA Section */}
        <Card className="mt-12 bg-gradient-to-r from-[#2d5016] to-[#1f3810] text-white">
          <CardContent className="p-8 md:p-12 text-center">
            <Sparkles className="h-12 w-12 text-[#d2691e] mx-auto mb-4" />
            <h2 className="text-2xl md:text-3xl font-bold mb-4">Have a Digital Product or Service?</h2>
            <p className="text-lg text-gray-200 mb-6 max-w-2xl mx-auto">
              Sell your eBooks, online courses, digital services, or subscriptions on TradePassport and reach customers globally.
            </p>
            <Button 
              onClick={() => onPageChange('publish-digital-product')}
              className="bg-[#d2691e] hover:bg-[#a0531a] text-white"
              size="lg"
            >
              <Zap className="h-5 w-5 mr-2" />
              Start Selling Digital Products
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
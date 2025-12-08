import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  Star, 
  ShoppingCart, 
  Heart, 
  Share2, 
  Download,
  BookOpen,
  GraduationCap,
  Briefcase,
  Repeat,
  Clock,
  Video,
  Users,
  Award,
  CheckCircle,
  FileText,
  Play,
  Lock,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  ThumbsUp
} from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useCart } from '../lib/CartContext';
import { useAuth } from '../lib/AuthContext';
import { toast } from 'sonner@2.0.3';
import { Separator } from './ui/separator';
import { Textarea } from './ui/textarea';
import { Progress } from './ui/progress';
import { Avatar, AvatarFallback } from './ui/avatar';

interface DigitalProductDetailProps {
  productId: string;
  onPageChange: (page: string, productId?: string) => void;
}

interface Chapter {
  id: string;
  title: string;
  description: string;
  duration: string;
  order_number: number;
  video_url?: string;
  is_free_preview: boolean;
}

interface Review {
  id: string;
  user_name: string;
  user_email: string;
  rating: number;
  comment: string;
  created_at: string;
  helpful_count: number;
}

export function DigitalProductDetail({ productId, onPageChange }: DigitalProductDetailProps) {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [product, setProduct] = useState<any>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedChapter, setExpandedChapter] = useState<string | null>(null);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    fetchProductDetails();
  }, [productId]);

  const fetchProductDetails = async () => {
    try {
      const { supabase } = await import('../lib/supabaseClient');
      
      // Fetch product
      const { data: productData, error: productError } = await supabase
        .from('digital_products')
        .select('*')
        .eq('id', productId)
        .single();

      if (productError) {
        console.error('Error fetching product:', productError);
        toast.error('Failed to load product details');
        return;
      }

      setProduct(productData);

      // Fetch chapters if it's a course
      if (productData.product_type === 'course') {
        const { data: chaptersData, error: chaptersError } = await supabase
          .from('course_chapters')
          .select('*')
          .eq('digital_product_id', productId)
          .order('order_number', { ascending: true });

        if (!chaptersError && chaptersData) {
          setChapters(chaptersData);
        }
      }

      // Fetch reviews
      const { data: reviewsData, error: reviewsError } = await supabase
        .from('digital_product_reviews')
        .select('*')
        .eq('digital_product_id', productId)
        .order('created_at', { ascending: false });

      if (!reviewsError && reviewsData) {
        setReviews(reviewsData);
      }

    } catch (error) {
      console.error('Exception fetching product details:', error);
      toast.error('An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = () => {
    if (!product) return;
    
    addToCart(product.id, 1, 'digital');
    toast.success(`${product.title} added to cart`);
  };

  const handleSubmitReview = async () => {
    if (!user) {
      toast.error('Please login to submit a review');
      return;
    }

    if (!newReview.comment.trim()) {
      toast.error('Please write a review comment');
      return;
    }

    setSubmittingReview(true);
    try {
      const { supabase } = await import('../lib/supabaseClient');
      
      const { error } = await supabase
        .from('digital_product_reviews')
        .insert({
          digital_product_id: productId,
          user_id: user.id,
          user_name: user.name || user.email,
          user_email: user.email,
          rating: newReview.rating,
          comment: newReview.comment,
          helpful_count: 0
        });

      if (error) throw error;

      toast.success('Review submitted successfully!');
      setNewReview({ rating: 5, comment: '' });
      fetchProductDetails(); // Refresh reviews
    } catch (error) {
      console.error('Error submitting review:', error);
      toast.error('Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleShareLink = () => {
    const shareUrl = `${window.location.origin}?page=digital-product-detail&productId=${productId}`;
    navigator.clipboard.writeText(shareUrl);
    toast.success('Link copied to clipboard!');
  };

  const calculateAverageRating = () => {
    if (reviews.length === 0) return 0;
    const sum = reviews.reduce((acc, review) => acc + review.rating, 0);
    return (sum / reviews.length).toFixed(1);
  };

  const getRatingDistribution = () => {
    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach(review => {
      distribution[review.rating as keyof typeof distribution]++;
    });
    return distribution;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2d5016]"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-8 text-center">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Product Not Found</h3>
            <p className="text-gray-600 mb-4">The product you're looking for doesn't exist.</p>
            <Button onClick={() => onPageChange('digital-products')} className="bg-[#2d5016] hover:bg-[#1f3810]">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Marketplace
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const getProductIcon = () => {
    switch (product.product_type) {
      case 'book': return BookOpen;
      case 'course': return GraduationCap;
      case 'service': return Briefcase;
      case 'subscription': return Repeat;
      default: return FileText;
    }
  };

  const ProductIcon = getProductIcon();
  const averageRating = calculateAverageRating();
  const ratingDistribution = getRatingDistribution();

  return (
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-0">
      {/* Navigation */}
      <div className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 py-3">
          <Button
            variant="ghost"
            onClick={() => onPageChange('digital-products')}
            className="text-[#2d5016] hover:bg-[#f5f3f0]"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Digital Products
          </Button>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Product Header */}
            <Card className="mb-6">
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Cover Image */}
                  <div className="md:col-span-1">
                    <div className="aspect-[3/4] rounded-lg overflow-hidden">
                      <ImageWithFallback
                        src={product.cover_image}
                        alt={product.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>

                  {/* Product Info */}
                  <div className="md:col-span-2">
                    <div className="flex items-center space-x-2 mb-3">
                      <Badge className="bg-blue-600 text-white">
                        <ProductIcon className="h-3 w-3 mr-1" />
                        {product.product_type}
                      </Badge>
                      {product.is_bestseller && (
                        <Badge className="bg-[#d2691e] text-white">Bestseller</Badge>
                      )}
                    </div>

                    <h1 className="text-3xl font-bold mb-2">{product.title}</h1>
                    <p className="text-lg text-gray-600 mb-4">by {product.author}</p>

                    {/* Rating */}
                    <div className="flex items-center space-x-2 mb-4">
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-5 w-5 ${i < Math.floor(Number(averageRating)) ? 'fill-[#d2691e] text-[#d2691e]' : 'text-gray-300'}`}
                          />
                        ))}
                      </div>
                      <span className="font-semibold">{averageRating}</span>
                      <span className="text-gray-500">({reviews.length} reviews)</span>
                    </div>

                    {/* Category */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      <Badge variant="outline">{product.category}</Badge>
                      {product.level && <Badge variant="outline">{product.level}</Badge>}
                    </div>

                    {/* Type-specific info */}
                    {product.product_type === 'course' && (
                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div className="flex items-center space-x-2">
                          <Clock className="h-5 w-5 text-gray-500" />
                          <div>
                            <p className="text-xs text-gray-500">Duration</p>
                            <p className="font-semibold">{product.duration}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Video className="h-5 w-5 text-gray-500" />
                          <div>
                            <p className="text-xs text-gray-500">Lessons</p>
                            <p className="font-semibold">{chapters.length} chapters</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Users className="h-5 w-5 text-gray-500" />
                          <div>
                            <p className="text-xs text-gray-500">Students</p>
                            <p className="font-semibold">{product.download_count || 0}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Award className="h-5 w-5 text-gray-500" />
                          <div>
                            <p className="text-xs text-gray-500">Level</p>
                            <p className="font-semibold">{product.level}</p>
                          </div>
                        </div>
                      </div>
                    )}

                    {product.product_type === 'service' && (
                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div className="flex items-center space-x-2">
                          <Clock className="h-5 w-5 text-gray-500" />
                          <div>
                            <p className="text-xs text-gray-500">Delivery Time</p>
                            <p className="font-semibold">{product.delivery_time}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Repeat className="h-5 w-5 text-gray-500" />
                          <div>
                            <p className="text-xs text-gray-500">Revisions</p>
                            <p className="font-semibold">{product.revisions}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Tabs for Content */}
            <Tabs defaultValue="overview" className="mb-6">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                {product.product_type === 'course' && (
                  <TabsTrigger value="curriculum">Curriculum</TabsTrigger>
                )}
                <TabsTrigger value="reviews">Reviews ({reviews.length})</TabsTrigger>
              </TabsList>

              {/* Overview Tab */}
              <TabsContent value="overview">
                <Card>
                  <CardHeader>
                    <CardTitle>Description</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700 whitespace-pre-line">{product.description}</p>
                    
                    {product.product_type === 'course' && product.syllabus && (
                      <div className="mt-6">
                        <h3 className="font-semibold mb-2">What You'll Learn</h3>
                        <p className="text-gray-700 whitespace-pre-line">{product.syllabus}</p>
                      </div>
                    )}

                    {product.product_type === 'service' && product.requirements && (
                      <div className="mt-6">
                        <h3 className="font-semibold mb-2">Requirements</h3>
                        <p className="text-gray-700 whitespace-pre-line">{product.requirements}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Curriculum Tab (Courses Only) */}
              {product.product_type === 'course' && (
                <TabsContent value="curriculum">
                  <Card>
                    <CardHeader>
                      <CardTitle>Course Curriculum</CardTitle>
                      <p className="text-sm text-gray-600">
                        {chapters.length} chapters • {product.duration}
                      </p>
                    </CardHeader>
                    <CardContent>
                      {chapters.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                          <Video className="h-12 w-12 mx-auto mb-2 text-gray-400" />
                          <p>No chapters added yet</p>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {chapters.map((chapter, index) => (
                            <div key={chapter.id} className="border rounded-lg overflow-hidden">
                              <button
                                onClick={() => setExpandedChapter(expandedChapter === chapter.id ? null : chapter.id)}
                                className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                              >
                                <div className="flex items-center space-x-4">
                                  <div className="flex items-center justify-center w-10 h-10 rounded-full bg-[#2d5016] text-white font-semibold">
                                    {index + 1}
                                  </div>
                                  <div className="text-left">
                                    <h4 className="font-semibold">{chapter.title}</h4>
                                    <div className="flex items-center space-x-3 text-sm text-gray-600 mt-1">
                                      {chapter.video_url ? (
                                        <span className="flex items-center">
                                          <Play className="h-3 w-3 mr-1" />
                                          Video
                                        </span>
                                      ) : (
                                        <span className="flex items-center">
                                          <Lock className="h-3 w-3 mr-1" />
                                          No video
                                        </span>
                                      )}
                                      <span className="flex items-center">
                                        <Clock className="h-3 w-3 mr-1" />
                                        {chapter.duration}
                                      </span>
                                      {chapter.is_free_preview && (
                                        <Badge variant="outline" className="text-xs">Free Preview</Badge>
                                      )}
                                    </div>
                                  </div>
                                </div>
                                {expandedChapter === chapter.id ? (
                                  <ChevronUp className="h-5 w-5 text-gray-400" />
                                ) : (
                                  <ChevronDown className="h-5 w-5 text-gray-400" />
                                )}
                              </button>
                              
                              {expandedChapter === chapter.id && (
                                <div className="px-4 pb-4 bg-gray-50">
                                  <p className="text-gray-700">{chapter.description}</p>
                                  {chapter.video_url && chapter.is_free_preview && (
                                    <div className="mt-3">
                                      <video
                                        controls
                                        className="w-full rounded-lg"
                                        src={chapter.video_url}
                                      >
                                        Your browser does not support the video tag.
                                      </video>
                                    </div>
                                  )}
                                  {chapter.video_url && !chapter.is_free_preview && (
                                    <div className="mt-3 p-4 bg-gray-100 rounded-lg text-center">
                                      <Lock className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                                      <p className="text-sm text-gray-600">Purchase this course to unlock this video</p>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
              )}

              {/* Reviews Tab */}
              <TabsContent value="reviews">
                <div className="space-y-6">
                  {/* Rating Overview */}
                  <Card>
                    <CardContent className="p-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Average Rating */}
                        <div className="text-center">
                          <div className="text-5xl font-bold mb-2">{averageRating}</div>
                          <div className="flex justify-center mb-2">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`h-6 w-6 ${i < Math.floor(Number(averageRating)) ? 'fill-[#d2691e] text-[#d2691e]' : 'text-gray-300'}`}
                              />
                            ))}
                          </div>
                          <p className="text-gray-600">{reviews.length} reviews</p>
                        </div>

                        {/* Rating Distribution */}
                        <div className="space-y-2">
                          {[5, 4, 3, 2, 1].map((rating) => {
                            const count = ratingDistribution[rating as keyof typeof ratingDistribution];
                            const percentage = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
                            return (
                              <div key={rating} className="flex items-center space-x-2">
                                <span className="text-sm w-12">{rating} star</span>
                                <Progress value={percentage} className="flex-1" />
                                <span className="text-sm text-gray-600 w-8">{count}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Write a Review */}
                  {user && (
                    <Card>
                      <CardHeader>
                        <CardTitle>Write a Review</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium mb-2">Rating</label>
                            <div className="flex space-x-2">
                              {[1, 2, 3, 4, 5].map((rating) => (
                                <button
                                  key={rating}
                                  onClick={() => setNewReview({ ...newReview, rating })}
                                  className="focus:outline-none"
                                >
                                  <Star
                                    className={`h-8 w-8 cursor-pointer ${rating <= newReview.rating ? 'fill-[#d2691e] text-[#d2691e]' : 'text-gray-300'}`}
                                  />
                                </button>
                              ))}
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-2">Your Review</label>
                            <Textarea
                              value={newReview.comment}
                              onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                              placeholder="Share your experience with this product..."
                              rows={4}
                            />
                          </div>
                          <Button
                            onClick={handleSubmitReview}
                            disabled={submittingReview}
                            className="bg-[#2d5016] hover:bg-[#1f3810]"
                          >
                            {submittingReview ? 'Submitting...' : 'Submit Review'}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Reviews List */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Customer Reviews</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {reviews.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                          <MessageSquare className="h-12 w-12 mx-auto mb-2 text-gray-400" />
                          <p>No reviews yet. Be the first to review!</p>
                        </div>
                      ) : (
                        <div className="space-y-6">
                          {reviews.map((review) => (
                            <div key={review.id} className="border-b pb-6 last:border-b-0">
                              <div className="flex items-start space-x-4">
                                <Avatar>
                                  <AvatarFallback className="bg-[#2d5016] text-white">
                                    {review.user_name.charAt(0).toUpperCase()}
                                  </AvatarFallback>
                                </Avatar>
                                <div className="flex-1">
                                  <div className="flex items-center justify-between mb-2">
                                    <div>
                                      <h4 className="font-semibold">{review.user_name}</h4>
                                      <p className="text-sm text-gray-500">
                                        {new Date(review.created_at).toLocaleDateString('en-US', {
                                          year: 'numeric',
                                          month: 'long',
                                          day: 'numeric'
                                        })}
                                      </p>
                                    </div>
                                    <div className="flex">
                                      {[...Array(5)].map((_, i) => (
                                        <Star
                                          key={i}
                                          className={`h-4 w-4 ${i < review.rating ? 'fill-[#d2691e] text-[#d2691e]' : 'text-gray-300'}`}
                                        />
                                      ))}
                                    </div>
                                  </div>
                                  <p className="text-gray-700 mb-3">{review.comment}</p>
                                  <div className="flex items-center space-x-4">
                                    <button className="flex items-center space-x-1 text-sm text-gray-600 hover:text-[#2d5016]">
                                      <ThumbsUp className="h-4 w-4" />
                                      <span>Helpful ({review.helpful_count})</span>
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar - Purchase Card */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4">
              <CardContent className="p-6">
                <div className="text-center mb-6">
                  <div className="text-3xl font-bold text-[#2d5016] mb-2">
                    ${product.price}
                    {product.billing_cycle && (
                      <span className="text-base text-gray-600">/{product.billing_cycle}</span>
                    )}
                  </div>
                  {product.ebook_price && product.price !== product.ebook_price && (
                    <p className="text-sm text-gray-600">eBook: ${product.ebook_price}</p>
                  )}
                </div>

                <div className="space-y-3">
                  <Button
                    onClick={handleAddToCart}
                    className="w-full bg-[#2d5016] hover:bg-[#1f3810]"
                    size="lg"
                  >
                    <ShoppingCart className="h-5 w-5 mr-2" />
                    {product.product_type === 'subscription' ? 'Subscribe Now' :
                     product.product_type === 'service' ? 'Order Now' :
                     product.product_type === 'course' ? 'Enroll Now' : 'Buy Now'}
                  </Button>

                  <Button
                    onClick={handleShareLink}
                    variant="outline"
                    className="w-full"
                    size="lg"
                  >
                    <Share2 className="h-5 w-5 mr-2" />
                    Share
                  </Button>
                </div>

                <Separator className="my-6" />

                {/* What's Included */}
                <div>
                  <h3 className="font-semibold mb-4">What's Included:</h3>
                  <div className="space-y-3">
                    {product.product_type === 'course' && (
                      <>
                        <div className="flex items-center space-x-2 text-sm">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          <span>{chapters.length} video chapters</span>
                        </div>
                        <div className="flex items-center space-x-2 text-sm">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          <span>Lifetime access</span>
                        </div>
                        <div className="flex items-center space-x-2 text-sm">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          <span>Certificate of completion</span>
                        </div>
                      </>
                    )}
                    {product.product_type === 'book' && (
                      <>
                        <div className="flex items-center space-x-2 text-sm">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          <span>Digital download</span>
                        </div>
                        <div className="flex items-center space-x-2 text-sm">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          <span>Read on any device</span>
                        </div>
                      </>
                    )}
                    {product.product_type === 'service' && (
                      <>
                        <div className="flex items-center space-x-2 text-sm">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          <span>{product.delivery_time} delivery</span>
                        </div>
                        <div className="flex items-center space-x-2 text-sm">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          <span>{product.revisions} revisions</span>
                        </div>
                      </>
                    )}
                    <div className="flex items-center space-x-2 text-sm">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span>Money-back guarantee</span>
                    </div>
                  </div>
                </div>

                <Separator className="my-6" />

                {/* Seller Info */}
                <div>
                  <h3 className="font-semibold mb-2">Seller</h3>
                  <p className="text-sm text-gray-700">{product.author}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {product.download_count || 0} sales
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

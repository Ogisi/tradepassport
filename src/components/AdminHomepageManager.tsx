import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Upload, 
  Image as ImageIcon,
  Calendar,
  Star,
  TrendingUp,
  Loader2,
  Save,
  X
} from 'lucide-react';
import { adminAPI, productAPI } from '../lib/api';
import { uploadImage } from '../lib/imageUpload';
import { toast } from 'sonner@2.0.3';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { useAuth } from '../lib/AuthContext';

export function AdminHomepageManager() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [sliders, setSliders] = useState<any[]>([]);
  const [promotedProducts, setPromotedProducts] = useState<any[]>([]);
  const [allProducts, setAllProducts] = useState<any[]>([]);
  const [showSliderDialog, setShowSliderDialog] = useState(false);
  const [showPromoteDialog, setShowPromoteDialog] = useState(false);
  const [editingSlider, setEditingSlider] = useState<any>(null);
  const [imagePreview, setImagePreview] = useState<string>('');

  const [sliderForm, setSliderForm] = useState({
    title: '',
    subtitle: '',
    image: '',
    imageFile: null as File | null,
    cta_text: '',
    cta_link: '',
    order_index: 0,
  });

  const [promoteForm, setPromoteForm] = useState({
    product_id: '',
    promotion_end: '',
    priority: 0,
  });

  // Check if user is admin
  if (!user?.isAdmin) {
    return (
      <div className="max-w-4xl mx-auto p-6 mt-12">
        <Card>
          <CardContent className="pt-6 text-center py-12">
            <p className="text-gray-600">Access denied. Admin privileges required.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [slidersData, promotedData, productsData] = await Promise.all([
        adminAPI.getSliders(),
        adminAPI.getPromotedProducts(),
        productAPI.getProducts({ limit: 1000 }),
      ]);

      setSliders(slidersData);
      setPromotedProducts(promotedData);
      setAllProducts(productsData.products);
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Failed to load homepage data');
    } finally {
      setLoading(false);
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSliderForm({ ...sliderForm, imageFile: file });
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveSlider = async () => {
    try {
      setLoading(true);

      let imageUrl = sliderForm.image;
      
      // Upload image if new file selected
      if (sliderForm.imageFile) {
        console.log('📤 Uploading slider image to Supabase Storage...');
        const { uploadSliderImage } = await import('../lib/storageUpload');
        const uploadResult = await uploadSliderImage(sliderForm.imageFile);
        imageUrl = uploadResult.url;
        console.log('✅ Slider image uploaded:', imageUrl);
      }

      const sliderData = {
        title: sliderForm.title,
        subtitle: sliderForm.subtitle,
        image: imageUrl,
        cta_text: sliderForm.cta_text,
        cta_link: sliderForm.cta_link,
        order_index: sliderForm.order_index,
        is_active: true,
      };

      if (editingSlider) {
        await adminAPI.updateSlider(editingSlider.id, sliderData);
        toast.success('Slider updated successfully');
      } else {
        await adminAPI.createSlider(sliderData);
        toast.success('Slider created successfully');
      }

      setShowSliderDialog(false);
      resetSliderForm();
      await loadData();
    } catch (error) {
      console.error('Error saving slider:', error);
      toast.error('Failed to save slider');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSlider = async (id: string) => {
    if (!confirm('Are you sure you want to delete this slider?')) return;

    try {
      await adminAPI.deleteSlider(id);
      toast.success('Slider deleted successfully');
      await loadData();
    } catch (error) {
      console.error('Error deleting slider:', error);
      toast.error('Failed to delete slider');
    }
  };

  const handlePromoteProduct = async () => {
    if (!promoteForm.product_id || !promoteForm.promotion_end) {
      toast.error('Please select a product and set an end date');
      return;
    }

    try {
      setLoading(true);

      await adminAPI.createPromotedProduct({
        product_id: promoteForm.product_id,
        promotion_start: new Date().toISOString(),
        promotion_end: new Date(promoteForm.promotion_end).toISOString(),
        priority: promoteForm.priority,
        is_active: true,
      });

      toast.success('Product promoted successfully');
      setShowPromoteDialog(false);
      resetPromoteForm();
      await loadData();
    } catch (error) {
      console.error('Error promoting product:', error);
      toast.error('Failed to promote product');
    } finally {
      setLoading(false);
    }
  };

  const handleRemovePromotion = async (id: string) => {
    if (!confirm('Are you sure you want to remove this promotion?')) return;

    try {
      await adminAPI.deletePromotedProduct(id);
      toast.success('Promotion removed successfully');
      await loadData();
    } catch (error) {
      console.error('Error removing promotion:', error);
      toast.error('Failed to remove promotion');
    }
  };

  const handleToggleTopProduct = async (productId: string, isTop: boolean) => {
    try {
      await productAPI.updateProduct(productId, { is_top_product: !isTop });
      toast.success(isTop ? 'Removed from top products' : 'Added to top products');
      await loadData();
    } catch (error) {
      console.error('Error updating product:', error);
      toast.error('Failed to update product');
    }
  };

  const resetSliderForm = () => {
    setSliderForm({
      title: '',
      subtitle: '',
      image: '',
      imageFile: null,
      cta_text: '',
      cta_link: '',
      order_index: 0,
    });
    setImagePreview('');
    setEditingSlider(null);
  };

  const resetPromoteForm = () => {
    setPromoteForm({
      product_id: '',
      promotion_end: '',
      priority: 0,
    });
  };

  const openEditSlider = (slider: any) => {
    setEditingSlider(slider);
    setSliderForm({
      title: slider.title,
      subtitle: slider.subtitle || '',
      image: slider.image,
      imageFile: null,
      cta_text: slider.cta_text || '',
      cta_link: slider.cta_link || '',
      order_index: slider.order_index || 0,
    });
    setImagePreview(slider.image);
    setShowSliderDialog(true);
  };

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Homepage Manager</h1>
        <Badge variant="secondary">Admin Panel</Badge>
      </div>

      {/* Homepage Sliders Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <ImageIcon className="h-5 w-5" />
              Homepage Sliders
            </CardTitle>
            <Button 
              onClick={() => {
                resetSliderForm();
                setShowSliderDialog(true);
              }}
              size="sm"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Slider
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
            </div>
          ) : sliders.length === 0 ? (
            <p className="text-center text-gray-500 py-8">No sliders configured</p>
          ) : (
            <div className="space-y-4">
              {sliders.map((slider) => (
                <div key={slider.id} className="border rounded-lg p-4 flex items-center gap-4">
                  <img 
                    src={slider.image} 
                    alt={slider.title}
                    className="w-32 h-20 object-cover rounded"
                  />
                  <div className="flex-1">
                    <h3 className="font-semibold">{slider.title}</h3>
                    <p className="text-sm text-gray-600">{slider.subtitle}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="outline">Order: {slider.order_index}</Badge>
                      {slider.cta_text && (
                        <Badge variant="secondary">{slider.cta_text}</Badge>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEditSlider(slider)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteSlider(slider.id)}
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Promoted Products Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Promoted Products
            </CardTitle>
            <Button 
              onClick={() => setShowPromoteDialog(true)}
              size="sm"
            >
              <Plus className="h-4 w-4 mr-2" />
              Promote Product
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {promotedProducts.length === 0 ? (
            <p className="text-center text-gray-500 py-8">No promoted products</p>
          ) : (
            <div className="space-y-4">
              {promotedProducts.map((promo) => (
                <div key={promo.id} className="border rounded-lg p-4 flex items-center gap-4">
                  <div className="flex-1">
                    <h3 className="font-semibold">{promo.product?.name || promo.product?.title}</h3>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="outline">Priority: {promo.priority}</Badge>
                      <Badge variant="secondary">
                        <Calendar className="h-3 w-3 mr-1" />
                        Until: {new Date(promo.promotion_end).toLocaleDateString()}
                      </Badge>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleRemovePromotion(promo.id)}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Top Products Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="h-5 w-5" />
            Top Products
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {allProducts.slice(0, 10).map((product) => (
              <div key={product.id} className="flex items-center justify-between p-3 border rounded">
                <div>
                  <p className="font-medium">{product.name || product.title}</p>
                  <p className="text-sm text-gray-500">${product.price}</p>
                </div>
                <Button
                  variant={product.is_top_product ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleToggleTopProduct(product.id, product.is_top_product)}
                >
                  <Star className={`h-4 w-4 mr-1 ${product.is_top_product ? 'fill-current' : ''}`} />
                  {product.is_top_product ? 'Featured' : 'Feature'}
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Slider Dialog */}
      <Dialog open={showSliderDialog} onOpenChange={setShowSliderDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingSlider ? 'Edit Slider' : 'Add New Slider'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Title</Label>
              <Input
                value={sliderForm.title}
                onChange={(e) => setSliderForm({ ...sliderForm, title: e.target.value })}
                placeholder="Enter slider title"
              />
            </div>
            <div>
              <Label>Subtitle</Label>
              <Textarea
                value={sliderForm.subtitle}
                onChange={(e) => setSliderForm({ ...sliderForm, subtitle: e.target.value })}
                placeholder="Enter slider subtitle"
                rows={2}
              />
            </div>
            <div>
              <Label>Image</Label>
              <div className="mt-2">
                {imagePreview && (
                  <img src={imagePreview} alt="Preview" className="w-full h-48 object-cover rounded mb-2" />
                )}
                <Input
                  type="file"
                  accept="image/*"
                  onChange={handleImageSelect}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>CTA Text</Label>
                <Input
                  value={sliderForm.cta_text}
                  onChange={(e) => setSliderForm({ ...sliderForm, cta_text: e.target.value })}
                  placeholder="e.g., Shop Now"
                />
              </div>
              <div>
                <Label>CTA Link</Label>
                <Input
                  value={sliderForm.cta_link}
                  onChange={(e) => setSliderForm({ ...sliderForm, cta_link: e.target.value })}
                  placeholder="e.g., /products"
                />
              </div>
            </div>
            <div>
              <Label>Display Order</Label>
              <Input
                type="number"
                value={sliderForm.order_index}
                onChange={(e) => setSliderForm({ ...sliderForm, order_index: parseInt(e.target.value) })}
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowSliderDialog(false)}>
                <X className="h-4 w-4 mr-2" />
                Cancel
              </Button>
              <Button onClick={handleSaveSlider} disabled={loading}>
                {loading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Save className="h-4 w-4 mr-2" />
                )}
                Save Slider
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Promote Product Dialog */}
      <Dialog open={showPromoteDialog} onOpenChange={setShowPromoteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Promote Product</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Select Product</Label>
              <Select 
                value={promoteForm.product_id}
                onValueChange={(value) => setPromoteForm({ ...promoteForm, product_id: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose a product" />
                </SelectTrigger>
                <SelectContent>
                  {allProducts.map((product) => (
                    <SelectItem key={product.id} value={product.id}>
                      {product.name || product.title} - ${product.price}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Promotion End Date</Label>
              <Input
                type="datetime-local"
                value={promoteForm.promotion_end}
                onChange={(e) => setPromoteForm({ ...promoteForm, promotion_end: e.target.value })}
              />
            </div>
            <div>
              <Label>Priority (higher shows first)</Label>
              <Input
                type="number"
                value={promoteForm.priority}
                onChange={(e) => setPromoteForm({ ...promoteForm, priority: parseInt(e.target.value) })}
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowPromoteDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handlePromoteProduct} disabled={loading}>
                {loading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <TrendingUp className="h-4 w-4 mr-2" />
                )}
                Promote
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Switch } from './ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Image, Trash2, Edit, Plus, Star, Calendar, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '../lib/supabaseClient';

interface HeroSlider {
  id: string;
  title: string;
  description?: string;
  image_url: string;
  link_url?: string;
  is_active: boolean;
  created_at: string;
}

interface Promotion {
  id: string;
  title: string;
  description?: string;
  image_url?: string;
  link_url?: string;
  start_date: string;
  end_date: string;
  is_active: boolean;
  created_at: string;
}

interface Product {
  id: string;
  name: string;
  price: number;
  images: string[];
  is_featured: boolean;
  status: string;
}

export function AdminContentManager() {
  const [sliders, setSliders] = useState<HeroSlider[]>([]);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Dialog states
  const [sliderDialogOpen, setSliderDialogOpen] = useState(false);
  const [promotionDialogOpen, setPromotionDialogOpen] = useState(false);
  const [editingSlider, setEditingSlider] = useState<HeroSlider | null>(null);
  const [editingPromotion, setEditingPromotion] = useState<Promotion | null>(null);

  // Form states
  const [sliderForm, setSliderForm] = useState({
    title: '',
    description: '',
    image_url: '',
    link_url: '',
    is_active: true
  });

  const [promotionForm, setPromotionForm] = useState({
    title: '',
    description: '',
    image_url: '',
    link_url: '',
    start_date: '',
    end_date: '',
    is_active: true
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      // Load sliders
      const { data: slidersData } = await supabase
        .from('hero_sliders')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (slidersData) setSliders(slidersData);

      // Load promotions
      const { data: promotionsData } = await supabase
        .from('promotions')
        .select('*')
        .order('start_date', { ascending: false });
      
      if (promotionsData) setPromotions(promotionsData);

      // Load products
      const { data: productsData } = await supabase
        .from('products')
        .select('id, name, price, images, is_featured, status')
        .eq('status', 'approved')
        .order('is_featured', { ascending: false });
      
      if (productsData) setProducts(productsData);

    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Failed to load content');
    } finally {
      setLoading(false);
    }
  };

  // ===== SLIDER FUNCTIONS =====
  const handleSaveSlider = async () => {
    try {
      if (!sliderForm.title || !sliderForm.image_url) {
        toast.error('Title and image URL are required');
        return;
      }

      if (editingSlider) {
        // Update existing
        const { error } = await supabase
          .from('hero_sliders')
          .update(sliderForm)
          .eq('id', editingSlider.id);

        if (error) throw error;
        toast.success('Slider updated successfully');
      } else {
        // Create new
        const { error } = await supabase
          .from('hero_sliders')
          .insert([sliderForm]);

        if (error) throw error;
        toast.success('Slider created successfully');
      }

      setSliderDialogOpen(false);
      resetSliderForm();
      loadData();
    } catch (error) {
      console.error('Error saving slider:', error);
      toast.error('Failed to save slider');
    }
  };

  const handleDeleteSlider = async (id: string) => {
    if (!confirm('Are you sure you want to delete this slider?')) return;

    try {
      const { error } = await supabase
        .from('hero_sliders')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success('Slider deleted');
      loadData();
    } catch (error) {
      console.error('Error deleting slider:', error);
      toast.error('Failed to delete slider');
    }
  };

  const handleToggleSlider = async (id: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('hero_sliders')
        .update({ is_active: !currentStatus })
        .eq('id', id);

      if (error) throw error;
      toast.success(`Slider ${!currentStatus ? 'activated' : 'deactivated'}`);
      loadData();
    } catch (error) {
      console.error('Error toggling slider:', error);
      toast.error('Failed to update slider');
    }
  };

  const resetSliderForm = () => {
    setSliderForm({
      title: '',
      description: '',
      image_url: '',
      link_url: '',
      is_active: true
    });
    setEditingSlider(null);
  };

  const openEditSlider = (slider: HeroSlider) => {
    setEditingSlider(slider);
    setSliderForm({
      title: slider.title,
      description: slider.description || '',
      image_url: slider.image_url,
      link_url: slider.link_url || '',
      is_active: slider.is_active
    });
    setSliderDialogOpen(true);
  };

  // ===== PROMOTION FUNCTIONS =====
  const handleSavePromotion = async () => {
    try {
      if (!promotionForm.title || !promotionForm.start_date || !promotionForm.end_date) {
        toast.error('Title, start date, and end date are required');
        return;
      }

      if (editingPromotion) {
        // Update existing
        const { error } = await supabase
          .from('promotions')
          .update(promotionForm)
          .eq('id', editingPromotion.id);

        if (error) throw error;
        toast.success('Promotion updated successfully');
      } else {
        // Create new
        const { error } = await supabase
          .from('promotions')
          .insert([promotionForm]);

        if (error) throw error;
        toast.success('Promotion created successfully');
      }

      setPromotionDialogOpen(false);
      resetPromotionForm();
      loadData();
    } catch (error) {
      console.error('Error saving promotion:', error);
      toast.error('Failed to save promotion');
    }
  };

  const handleDeletePromotion = async (id: string) => {
    if (!confirm('Are you sure you want to delete this promotion?')) return;

    try {
      const { error } = await supabase
        .from('promotions')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success('Promotion deleted');
      loadData();
    } catch (error) {
      console.error('Error deleting promotion:', error);
      toast.error('Failed to delete promotion');
    }
  };

  const handleTogglePromotion = async (id: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('promotions')
        .update({ is_active: !currentStatus })
        .eq('id', id);

      if (error) throw error;
      toast.success(`Promotion ${!currentStatus ? 'activated' : 'deactivated'}`);
      loadData();
    } catch (error) {
      console.error('Error toggling promotion:', error);
      toast.error('Failed to update promotion');
    }
  };

  const resetPromotionForm = () => {
    setPromotionForm({
      title: '',
      description: '',
      image_url: '',
      link_url: '',
      start_date: '',
      end_date: '',
      is_active: true
    });
    setEditingPromotion(null);
  };

  const openEditPromotion = (promotion: Promotion) => {
    setEditingPromotion(promotion);
    setPromotionForm({
      title: promotion.title,
      description: promotion.description || '',
      image_url: promotion.image_url || '',
      link_url: promotion.link_url || '',
      start_date: new Date(promotion.start_date).toISOString().split('T')[0],
      end_date: new Date(promotion.end_date).toISOString().split('T')[0],
      is_active: promotion.is_active
    });
    setPromotionDialogOpen(true);
  };

  // ===== FEATURED PRODUCTS FUNCTIONS =====
  const handleToggleFeatured = async (id: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('products')
        .update({ is_featured: !currentStatus })
        .eq('id', id);

      if (error) throw error;
      toast.success(`Product ${!currentStatus ? 'featured' : 'unfeatured'}`);
      loadData();
    } catch (error) {
      console.error('Error toggling featured:', error);
      toast.error('Failed to update product');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2d5016]"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl text-gray-900">Content Management</h2>
        <p className="text-gray-600">Manage sliders, promotions, and featured products</p>
      </div>

      <Tabs defaultValue="sliders" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="sliders">Hero Sliders</TabsTrigger>
          <TabsTrigger value="promotions">Promotions</TabsTrigger>
          <TabsTrigger value="featured">Featured Products</TabsTrigger>
        </TabsList>

        {/* HERO SLIDERS TAB */}
        <TabsContent value="sliders" className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-sm text-gray-600">{sliders.length} sliders</p>
            <Dialog open={sliderDialogOpen} onOpenChange={setSliderDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => { resetSliderForm(); setSliderDialogOpen(true); }} className="bg-[#2d5016] hover:bg-[#1f3810]">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Slider
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>{editingSlider ? 'Edit' : 'Add'} Hero Slider</DialogTitle>
                  <DialogDescription>
                    Create or edit homepage hero slider
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label>Title *</Label>
                    <Input
                      value={sliderForm.title}
                      onChange={(e) => setSliderForm({ ...sliderForm, title: e.target.value })}
                      placeholder="e.g., Authentic African Textiles"
                    />
                  </div>
                  <div>
                    <Label>Description</Label>
                    <Textarea
                      value={sliderForm.description}
                      onChange={(e) => setSliderForm({ ...sliderForm, description: e.target.value })}
                      placeholder="Brief description..."
                    />
                  </div>
                  <div>
                    <Label>Image URL *</Label>
                    <Input
                      value={sliderForm.image_url}
                      onChange={(e) => setSliderForm({ ...sliderForm, image_url: e.target.value })}
                      placeholder="https://..."
                    />
                  </div>
                  <div>
                    <Label>Link URL (optional)</Label>
                    <Input
                      value={sliderForm.link_url}
                      onChange={(e) => setSliderForm({ ...sliderForm, link_url: e.target.value })}
                      placeholder="/products?category=..."
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={sliderForm.is_active}
                      onCheckedChange={(checked) => setSliderForm({ ...sliderForm, is_active: checked })}
                    />
                    <Label>Active</Label>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setSliderDialogOpen(false)}>Cancel</Button>
                  <Button onClick={handleSaveSlider} className="bg-[#2d5016] hover:bg-[#1f3810]">Save</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4">
            {sliders.map((slider) => (
              <Card key={slider.id}>
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    <img
                      src={slider.image_url}
                      alt={slider.title}
                      className="w-32 h-20 object-cover rounded"
                    />
                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-medium text-gray-900">{slider.title}</h3>
                          <p className="text-sm text-gray-600">{slider.description}</p>
                          {slider.link_url && (
                            <p className="text-xs text-blue-600 mt-1">{slider.link_url}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleToggleSlider(slider.id, slider.is_active)}
                          >
                            {slider.is_active ? (
                              <Eye className="w-4 h-4 text-green-600" />
                            ) : (
                              <EyeOff className="w-4 h-4 text-gray-400" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openEditSlider(slider)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteSlider(slider.id)}
                          >
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            {sliders.length === 0 && (
              <Card>
                <CardContent className="p-12 text-center">
                  <Image className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-600">No sliders yet. Add your first slider!</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* PROMOTIONS TAB */}
        <TabsContent value="promotions" className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-sm text-gray-600">{promotions.length} promotions</p>
            <Dialog open={promotionDialogOpen} onOpenChange={setPromotionDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => { resetPromotionForm(); setPromotionDialogOpen(true); }} className="bg-[#2d5016] hover:bg-[#1f3810]">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Promotion
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>{editingPromotion ? 'Edit' : 'Add'} Promotion</DialogTitle>
                  <DialogDescription>
                    Create or edit timed promotions
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label>Title *</Label>
                    <Input
                      value={promotionForm.title}
                      onChange={(e) => setPromotionForm({ ...promotionForm, title: e.target.value })}
                      placeholder="e.g., Summer Sale"
                    />
                  </div>
                  <div>
                    <Label>Description</Label>
                    <Textarea
                      value={promotionForm.description}
                      onChange={(e) => setPromotionForm({ ...promotionForm, description: e.target.value })}
                      placeholder="Promotion details..."
                    />
                  </div>
                  <div>
                    <Label>Image URL</Label>
                    <Input
                      value={promotionForm.image_url}
                      onChange={(e) => setPromotionForm({ ...promotionForm, image_url: e.target.value })}
                      placeholder="https://..."
                    />
                  </div>
                  <div>
                    <Label>Link URL</Label>
                    <Input
                      value={promotionForm.link_url}
                      onChange={(e) => setPromotionForm({ ...promotionForm, link_url: e.target.value })}
                      placeholder="/products?..."
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Start Date *</Label>
                      <Input
                        type="date"
                        value={promotionForm.start_date}
                        onChange={(e) => setPromotionForm({ ...promotionForm, start_date: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label>End Date *</Label>
                      <Input
                        type="date"
                        value={promotionForm.end_date}
                        onChange={(e) => setPromotionForm({ ...promotionForm, end_date: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={promotionForm.is_active}
                      onCheckedChange={(checked) => setPromotionForm({ ...promotionForm, is_active: checked })}
                    />
                    <Label>Active</Label>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setPromotionDialogOpen(false)}>Cancel</Button>
                  <Button onClick={handleSavePromotion} className="bg-[#2d5016] hover:bg-[#1f3810]">Save</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4">
            {promotions.map((promo) => {
              const now = new Date();
              const start = new Date(promo.start_date);
              const end = new Date(promo.end_date);
              const isActive = promo.is_active && now >= start && now <= end;
              const status = !promo.is_active ? 'Inactive' : now < start ? 'Scheduled' : now > end ? 'Expired' : 'Active';

              return (
                <Card key={promo.id}>
                  <CardContent className="p-4">
                    <div className="flex gap-4">
                      {promo.image_url && (
                        <img
                          src={promo.image_url}
                          alt={promo.title}
                          className="w-32 h-20 object-cover rounded"
                        />
                      )}
                      <div className="flex-1">
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-medium text-gray-900">{promo.title}</h3>
                              <span className={`text-xs px-2 py-1 rounded ${
                                status === 'Active' ? 'bg-green-100 text-green-700' :
                                status === 'Scheduled' ? 'bg-blue-100 text-blue-700' :
                                status === 'Expired' ? 'bg-red-100 text-red-700' :
                                'bg-gray-100 text-gray-700'
                              }`}>
                                {status}
                              </span>
                            </div>
                            <p className="text-sm text-gray-600">{promo.description}</p>
                            <p className="text-xs text-gray-500 mt-1">
                              {new Date(promo.start_date).toLocaleDateString()} - {new Date(promo.end_date).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleTogglePromotion(promo.id, promo.is_active)}
                            >
                              {promo.is_active ? (
                                <Eye className="w-4 h-4 text-green-600" />
                              ) : (
                                <EyeOff className="w-4 h-4 text-gray-400" />
                              )}
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openEditPromotion(promo)}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeletePromotion(promo.id)}
                            >
                              <Trash2 className="w-4 h-4 text-red-600" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
            {promotions.length === 0 && (
              <Card>
                <CardContent className="p-12 text-center">
                  <Calendar className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-600">No promotions yet. Add your first promotion!</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* FEATURED PRODUCTS TAB */}
        <TabsContent value="featured" className="space-y-4">
          <p className="text-sm text-gray-600">
            {products.filter(p => p.is_featured).length} featured products
          </p>

          <div className="grid gap-4">
            {products.map((product) => (
              <Card key={product.id}>
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    <img
                      src={product.images[0] || '/placeholder.png'}
                      alt={product.name}
                      className="w-20 h-20 object-cover rounded"
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-medium text-gray-900">{product.name}</h3>
                          <p className="text-sm text-gray-600">${product.price.toFixed(2)}</p>
                        </div>
                        <Button
                          variant={product.is_featured ? "default" : "outline"}
                          size="sm"
                          onClick={() => handleToggleFeatured(product.id, product.is_featured)}
                          className={product.is_featured ? "bg-[#2d5016] hover:bg-[#1f3810]" : ""}
                        >
                          <Star className={`w-4 h-4 mr-2 ${product.is_featured ? 'fill-current' : ''}`} />
                          {product.is_featured ? 'Featured' : 'Feature'}
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            {products.length === 0 && (
              <Card>
                <CardContent className="p-12 text-center">
                  <Star className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-600">No approved products available</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
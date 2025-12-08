import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Video, 
  Upload, 
  Save, 
  X, 
  ArrowUp, 
  ArrowDown,
  Eye,
  Lock,
  Play,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { Switch } from './ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { toast } from 'sonner@2.0.3';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../lib/AuthContext';

interface Chapter {
  id: string;
  digital_product_id: string;
  title: string;
  description: string;
  duration: string;
  order_number: number;
  video_url?: string;
  is_free_preview: boolean;
  created_at: string;
}

interface ManageCourseChaptersProps {
  productId: string;
  productTitle: string;
}

export function ManageCourseChapters({ productId, productTitle }: ManageCourseChaptersProps) {
  const { user } = useAuth();
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingChapter, setEditingChapter] = useState<Chapter | null>(null);
  const [uploadingVideo, setUploadingVideo] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    duration: '',
    is_free_preview: false,
    video_file: null as File | null
  });

  useEffect(() => {
    fetchChapters();
  }, [productId]);

  const fetchChapters = async () => {
    try {
      const { data, error } = await supabase
        .from('course_chapters')
        .select('*')
        .eq('digital_product_id', productId)
        .order('order_number', { ascending: true });

      if (error) throw error;
      setChapters(data || []);
    } catch (error) {
      console.error('Error fetching chapters:', error);
      toast.error('Failed to load chapters');
    } finally {
      setLoading(false);
    }
  };

  const handleAddChapter = () => {
    setEditingChapter(null);
    setFormData({
      title: '',
      description: '',
      duration: '',
      is_free_preview: false,
      video_file: null
    });
    setShowAddDialog(true);
  };

  const handleEditChapter = (chapter: Chapter) => {
    setEditingChapter(chapter);
    setFormData({
      title: chapter.title,
      description: chapter.description,
      duration: chapter.duration,
      is_free_preview: chapter.is_free_preview,
      video_file: null
    });
    setShowAddDialog(true);
  };

  const handleVideoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Check file size (max 100MB)
      if (file.size > 100 * 1024 * 1024) {
        toast.error('Video file size must be less than 100MB');
        return;
      }
      // Check file type
      if (!file.type.startsWith('video/')) {
        toast.error('Please upload a valid video file');
        return;
      }
      setFormData({ ...formData, video_file: file });
    }
  };

  const uploadVideo = async (file: File): Promise<string | null> => {
    try {
      setUploadingVideo(true);
      
      // Create unique filename
      const fileExt = file.name.split('.').pop();
      const fileName = `${productId}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      
      // Upload to Supabase Storage
      const { data, error } = await supabase.storage
        .from('make-b858397b-course-videos')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (error) throw error;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('make-b858397b-course-videos')
        .getPublicUrl(fileName);

      return publicUrl;
    } catch (error) {
      console.error('Error uploading video:', error);
      toast.error('Failed to upload video');
      return null;
    } finally {
      setUploadingVideo(false);
    }
  };

  const handleSaveChapter = async () => {
    if (!formData.title || !formData.description || !formData.duration) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      let videoUrl = editingChapter?.video_url;

      // Upload video if a new file was selected
      if (formData.video_file) {
        const uploadedUrl = await uploadVideo(formData.video_file);
        if (!uploadedUrl) return; // Upload failed
        videoUrl = uploadedUrl;
      }

      if (editingChapter) {
        // Update existing chapter
        const { error } = await supabase
          .from('course_chapters')
          .update({
            title: formData.title,
            description: formData.description,
            duration: formData.duration,
            is_free_preview: formData.is_free_preview,
            video_url: videoUrl
          })
          .eq('id', editingChapter.id);

        if (error) throw error;
        toast.success('Chapter updated successfully');
      } else {
        // Add new chapter
        const nextOrderNumber = chapters.length > 0 
          ? Math.max(...chapters.map(c => c.order_number)) + 1 
          : 1;

        const { error } = await supabase
          .from('course_chapters')
          .insert({
            digital_product_id: productId,
            title: formData.title,
            description: formData.description,
            duration: formData.duration,
            order_number: nextOrderNumber,
            is_free_preview: formData.is_free_preview,
            video_url: videoUrl
          });

        if (error) throw error;
        toast.success('Chapter added successfully');
      }

      setShowAddDialog(false);
      fetchChapters();
    } catch (error) {
      console.error('Error saving chapter:', error);
      toast.error('Failed to save chapter');
    }
  };

  const handleDeleteChapter = async (chapterId: string, videoUrl?: string) => {
    if (!confirm('Are you sure you want to delete this chapter?')) return;

    try {
      // Delete video from storage if exists
      if (videoUrl) {
        const fileName = videoUrl.split('/').slice(-2).join('/');
        await supabase.storage
          .from('make-b858397b-course-videos')
          .remove([fileName]);
      }

      // Delete chapter from database
      const { error } = await supabase
        .from('course_chapters')
        .delete()
        .eq('id', chapterId);

      if (error) throw error;
      
      toast.success('Chapter deleted successfully');
      fetchChapters();
    } catch (error) {
      console.error('Error deleting chapter:', error);
      toast.error('Failed to delete chapter');
    }
  };

  const handleMoveChapter = async (chapterId: string, direction: 'up' | 'down') => {
    const currentIndex = chapters.findIndex(c => c.id === chapterId);
    if (currentIndex === -1) return;
    
    const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    if (targetIndex < 0 || targetIndex >= chapters.length) return;

    try {
      const currentChapter = chapters[currentIndex];
      const targetChapter = chapters[targetIndex];

      // Swap order numbers
      await supabase
        .from('course_chapters')
        .update({ order_number: targetChapter.order_number })
        .eq('id', currentChapter.id);

      await supabase
        .from('course_chapters')
        .update({ order_number: currentChapter.order_number })
        .eq('id', targetChapter.id);

      toast.success('Chapter order updated');
      fetchChapters();
    } catch (error) {
      console.error('Error reordering chapters:', error);
      toast.error('Failed to reorder chapters');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#2d5016]"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Course Chapters</h2>
          <p className="text-gray-600">{productTitle}</p>
        </div>
        <Button onClick={handleAddChapter} className="bg-[#2d5016] hover:bg-[#1f3810]">
          <Plus className="h-4 w-4 mr-2" />
          Add Chapter
        </Button>
      </div>

      {chapters.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Video className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="font-semibold mb-2">No Chapters Yet</h3>
            <p className="text-gray-600 mb-4">Start building your course by adding chapters</p>
            <Button onClick={handleAddChapter} className="bg-[#2d5016] hover:bg-[#1f3810]">
              <Plus className="h-4 w-4 mr-2" />
              Add Your First Chapter
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {chapters.map((chapter, index) => (
            <Card key={chapter.id}>
              <CardContent className="p-4">
                <div className="flex items-start space-x-4">
                  {/* Order Number */}
                  <div className="flex flex-col items-center space-y-2">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-[#2d5016] text-white font-semibold">
                      {index + 1}
                    </div>
                    <div className="flex flex-col space-y-1">
                      {index > 0 && (
                        <button
                          onClick={() => handleMoveChapter(chapter.id, 'up')}
                          className="p-1 hover:bg-gray-100 rounded"
                        >
                          <ArrowUp className="h-4 w-4 text-gray-600" />
                        </button>
                      )}
                      {index < chapters.length - 1 && (
                        <button
                          onClick={() => handleMoveChapter(chapter.id, 'down')}
                          className="p-1 hover:bg-gray-100 rounded"
                        >
                          <ArrowDown className="h-4 w-4 text-gray-600" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Chapter Info */}
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-semibold text-lg">{chapter.title}</h3>
                        <p className="text-sm text-gray-600 mt-1">{chapter.description}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEditChapter(chapter)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDeleteChapter(chapter.id, chapter.video_url)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    <div className="flex items-center flex-wrap gap-2 mt-3">
                      <Badge variant="outline" className="text-xs">
                        <Video className="h-3 w-3 mr-1" />
                        {chapter.duration}
                      </Badge>
                      {chapter.video_url ? (
                        <Badge className="bg-green-600 text-white text-xs">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Video Uploaded
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-orange-600 border-orange-600 text-xs">
                          <AlertCircle className="h-3 w-3 mr-1" />
                          No Video
                        </Badge>
                      )}
                      {chapter.is_free_preview ? (
                        <Badge className="bg-blue-600 text-white text-xs">
                          <Eye className="h-3 w-3 mr-1" />
                          Free Preview
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-xs">
                          <Lock className="h-3 w-3 mr-1" />
                          Locked
                        </Badge>
                      )}
                    </div>

                    {/* Video Preview */}
                    {chapter.video_url && (
                      <div className="mt-3">
                        <video
                          controls
                          className="w-full max-w-md rounded-lg"
                          src={chapter.video_url}
                        >
                          Your browser does not support the video tag.
                        </video>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add/Edit Chapter Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingChapter ? 'Edit Chapter' : 'Add New Chapter'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div>
              <Label>Chapter Title *</Label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g., Introduction to React Hooks"
              />
            </div>

            <div>
              <Label>Description *</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe what students will learn in this chapter..."
                rows={4}
              />
            </div>

            <div>
              <Label>Duration *</Label>
              <Input
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                placeholder="e.g., 15 mins, 1 hour"
              />
            </div>

            <div>
              <Label>Video Upload {editingChapter && editingChapter.video_url && '(Upload new video to replace)'}</Label>
              <div className="mt-2">
                <input
                  type="file"
                  accept="video/*"
                  onChange={handleVideoFileChange}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-[#2d5016] file:text-white hover:file:bg-[#1f3810] file:cursor-pointer cursor-pointer"
                />
                {formData.video_file && (
                  <p className="text-sm text-green-600 mt-2">
                    <CheckCircle className="h-4 w-4 inline mr-1" />
                    {formData.video_file.name} selected
                  </p>
                )}
                {editingChapter?.video_url && !formData.video_file && (
                  <p className="text-sm text-blue-600 mt-2">
                    <Play className="h-4 w-4 inline mr-1" />
                    Current video will be kept
                  </p>
                )}
                <p className="text-xs text-gray-500 mt-1">Max file size: 100MB. Supported formats: MP4, MOV, AVI</p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                checked={formData.is_free_preview}
                onCheckedChange={(checked) => setFormData({ ...formData, is_free_preview: checked })}
              />
              <Label className="cursor-pointer">
                Make this a free preview chapter (users can watch without purchasing)
              </Label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleSaveChapter} 
              className="bg-[#2d5016] hover:bg-[#1f3810]"
              disabled={uploadingVideo}
            >
              {uploadingVideo ? (
                <>
                  <Upload className="h-4 w-4 mr-2 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  {editingChapter ? 'Update Chapter' : 'Add Chapter'}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

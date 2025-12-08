import React, { useState } from 'react';
import { 
  CheckCircle, 
  XCircle, 
  RefreshCw, 
  AlertTriangle, 
  Download, 
  ExternalLink,
  MessageSquare,
  Clock,
  User,
  Package
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Alert, AlertDescription } from './ui/alert';
import { Separator } from './ui/separator';
import { toast } from 'sonner@2.0.3';
import { supabase } from '../lib/supabaseClient';

interface DigitalServiceOrderDetailsProps {
  orderId: string;
  serviceDetails: {
    sellerName: string;
    serviceName: string;
    orderDate: string;
    deliveryDate?: string;
    status: 'pending_delivery' | 'delivered' | 'approved' | 'revision_requested' | 'refund_requested';
    files?: Array<{ name: string; url: string; }>;
    links?: string[];
    sellerNotes?: string;
  };
  onStatusUpdate: (newStatus: string, feedback?: string) => void;
}

export function DigitalServiceOrderDetails({ 
  orderId, 
  serviceDetails,
  onStatusUpdate 
}: DigitalServiceOrderDetailsProps) {
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const [feedbackType, setFeedbackType] = useState<'redelivery' | 'refund' | null>(null);
  const [feedback, setFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'pending_delivery':
        return {
          label: 'Pending Delivery',
          color: 'bg-yellow-100 text-yellow-800',
          icon: <Clock className="h-4 w-4" />
        };
      case 'delivered':
        return {
          label: 'Delivered – Awaiting Your Action',
          color: 'bg-blue-100 text-blue-800',
          icon: <AlertTriangle className="h-4 w-4" />
        };
      case 'approved':
        return {
          label: 'Approved',
          color: 'bg-green-100 text-green-800',
          icon: <CheckCircle className="h-4 w-4" />
        };
      case 'revision_requested':
        return {
          label: 'Revision Requested',
          color: 'bg-orange-100 text-orange-800',
          icon: <RefreshCw className="h-4 w-4" />
        };
      case 'refund_requested':
        return {
          label: 'Refund Requested',
          color: 'bg-red-100 text-red-800',
          icon: <XCircle className="h-4 w-4" />
        };
      default:
        return {
          label: status,
          color: 'bg-gray-100 text-gray-800',
          icon: <Package className="h-4 w-4" />
        };
    }
  };

  const statusInfo = getStatusInfo(serviceDetails.status);

  const handleApprove = async () => {
    setSubmitting(true);
    try {
      // Update order status in database
      const { error } = await supabase
        .from('digital_service_orders')
        .update({ 
          status: 'approved',
          approved_at: new Date().toISOString()
        })
        .eq('id', orderId);

      if (error) throw error;

      toast.success('Delivery approved! Payment will be released to the seller.');
      onStatusUpdate('approved');
    } catch (error) {
      console.error('Error approving delivery:', error);
      toast.error('Failed to approve delivery. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestAction = (type: 'redelivery' | 'refund') => {
    setFeedbackType(type);
    setShowFeedbackForm(true);
  };

  const handleSubmitFeedback = async () => {
    if (!feedback.trim()) {
      toast.error('Please provide feedback explaining your request');
      return;
    }

    setSubmitting(true);
    try {
      const newStatus = feedbackType === 'redelivery' ? 'revision_requested' : 'refund_requested';
      
      // Update order status and add feedback
      const { error } = await supabase
        .from('digital_service_orders')
        .update({ 
          status: newStatus,
          buyer_feedback: feedback,
          feedback_date: new Date().toISOString()
        })
        .eq('id', orderId);

      if (error) throw error;

      toast.success(
        feedbackType === 'redelivery' 
          ? 'Revision requested. The seller will be notified.' 
          : 'Refund requested. Our team will review your request.'
      );
      onStatusUpdate(newStatus, feedback);
      setShowFeedbackForm(false);
      setFeedback('');
    } catch (error) {
      console.error('Error submitting feedback:', error);
      toast.error('Failed to submit request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Service Details Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Digital Service Order Details</CardTitle>
            <Badge className={statusInfo.color}>
              {statusInfo.icon}
              <span className="ml-1">{statusInfo.label}</span>
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Order Information */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label className="text-sm text-gray-600">Order ID</Label>
              <p className="font-medium">#{orderId.substring(0, 12).toUpperCase()}</p>
            </div>
            <div>
              <Label className="text-sm text-gray-600">Service</Label>
              <p className="font-medium">{serviceDetails.serviceName}</p>
            </div>
            <div>
              <Label className="text-sm text-gray-600">Seller</Label>
              <p className="font-medium flex items-center gap-1">
                <User className="h-4 w-4 text-gray-400" />
                {serviceDetails.sellerName}
              </p>
            </div>
            <div>
              <Label className="text-sm text-gray-600">Order Date</Label>
              <p className="font-medium">{serviceDetails.orderDate}</p>
            </div>
            {serviceDetails.deliveryDate && (
              <div>
                <Label className="text-sm text-gray-600">Delivery Date</Label>
                <p className="font-medium">{serviceDetails.deliveryDate}</p>
              </div>
            )}
          </div>

          {/* Seller Notes */}
          {serviceDetails.sellerNotes && (
            <>
              <Separator />
              <div>
                <Label className="text-sm text-gray-600">Seller Notes</Label>
                <div className="mt-2 bg-gray-50 p-3 rounded-lg">
                  <p className="text-sm">{serviceDetails.sellerNotes}</p>
                </div>
              </div>
            </>
          )}

          {/* Delivered Files */}
          {serviceDetails.files && serviceDetails.files.length > 0 && (
            <>
              <Separator />
              <div>
                <Label className="text-sm text-gray-600 mb-2 block">Delivered Files</Label>
                <div className="space-y-2">
                  {serviceDetails.files.map((file, index) => (
                    <div 
                      key={index}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <Download className="h-4 w-4 text-gray-400" />
                        <span className="text-sm font-medium">{file.name}</span>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => window.open(file.url, '_blank')}
                      >
                        Download
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Delivered Links */}
          {serviceDetails.links && serviceDetails.links.length > 0 && (
            <>
              <Separator />
              <div>
                <Label className="text-sm text-gray-600 mb-2 block">Delivered Links</Label>
                <div className="space-y-2">
                  {serviceDetails.links.map((link, index) => (
                    <div 
                      key={index}
                      className="flex items-center justify-between p-3 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
                    >
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <ExternalLink className="h-4 w-4 text-blue-600 flex-shrink-0" />
                        <span className="text-sm font-medium truncate">{link}</span>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => window.open(link, '_blank')}
                        className="ml-2 flex-shrink-0"
                      >
                        Open
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Action Buttons */}
      {serviceDetails.status === 'delivered' && !showFeedbackForm && (
        <Card>
          <CardHeader>
            <CardTitle>Review Delivery</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert className="bg-blue-50 border-blue-200">
              <MessageSquare className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-sm text-blue-800">
                Please review the delivered work. Choose an action below to proceed.
              </AlertDescription>
            </Alert>

            <div className="grid gap-3">
              <Button
                onClick={handleApprove}
                disabled={submitting}
                className="w-full bg-green-600 hover:bg-green-700 text-white h-12"
              >
                <CheckCircle className="h-5 w-5 mr-2" />
                Approve Delivery
              </Button>

              <Button
                onClick={() => handleRequestAction('redelivery')}
                disabled={submitting}
                variant="outline"
                className="w-full h-12 border-yellow-300 text-yellow-700 hover:bg-yellow-50"
              >
                <RefreshCw className="h-5 w-5 mr-2" />
                Request Re-Delivery
              </Button>

              <Button
                onClick={() => handleRequestAction('refund')}
                disabled={submitting}
                variant="outline"
                className="w-full h-12 border-red-300 text-red-700 hover:bg-red-50"
              >
                <XCircle className="h-5 w-5 mr-2" />
                Request Refund
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Feedback Form */}
      {showFeedbackForm && (
        <Card>
          <CardHeader>
            <CardTitle>
              {feedbackType === 'redelivery' ? 'Request Re-Delivery' : 'Request Refund'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="feedback">
                Please explain why you're requesting a {feedbackType === 'redelivery' ? 're-delivery' : 'refund'}
              </Label>
              <Textarea
                id="feedback"
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Provide detailed feedback to help the seller understand your concerns..."
                rows={5}
                className="mt-2"
              />
            </div>

            <div className="flex gap-3">
              <Button
                onClick={handleSubmitFeedback}
                disabled={submitting}
                className="flex-1 bg-[#2d5016] hover:bg-[#1f3810]"
              >
                {submitting ? 'Submitting...' : 'Submit Request'}
              </Button>
              <Button
                onClick={() => {
                  setShowFeedbackForm(false);
                  setFeedback('');
                  setFeedbackType(null);
                }}
                variant="outline"
                disabled={submitting}
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Status Messages */}
      {serviceDetails.status === 'approved' && (
        <Alert className="bg-green-50 border-green-200">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-sm text-green-800">
            You have approved this delivery. Payment has been released to the seller. Thank you!
          </AlertDescription>
        </Alert>
      )}

      {serviceDetails.status === 'revision_requested' && (
        <Alert className="bg-orange-50 border-orange-200">
          <RefreshCw className="h-4 w-4 text-orange-600" />
          <AlertDescription className="text-sm text-orange-800">
            Your revision request has been sent to the seller. They will re-deliver the work soon.
          </AlertDescription>
        </Alert>
      )}

      {serviceDetails.status === 'refund_requested' && (
        <Alert className="bg-red-50 border-red-200">
          <XCircle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-sm text-red-800">
            Your refund request is being reviewed by our support team. You'll receive an update within 24-48 hours.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}

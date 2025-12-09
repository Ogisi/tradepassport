import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

export function DebugProductImages({ productId }: { productId: string }) {
  const [productData, setProductData] = useState<any>(null);
  const [rawData, setRawData] = useState<any>(null);

  useEffect(() => {
    loadProductData();
  }, [productId]);

  const loadProductData = async () => {
    try {
      const { supabase } = await import('../lib/supabaseClient');
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', productId)
        .single();

      if (!error && data) {
        setRawData(data);
        console.log('📦 Raw product data from DB:', data);
        console.log('📦 Type of images field:', typeof data.images);
        console.log('📦 Images value:', data.images);
        
        // Parse if needed
        let parsedImages = data.images;
        if (typeof data.images === 'string') {
          try {
            parsedImages = JSON.parse(data.images);
          } catch (e) {
            parsedImages = [data.image];
          }
        } else if (!data.images) {
          parsedImages = [data.image];
        }
        
        setProductData({ ...data, parsedImages });
      }
    } catch (err) {
      console.error('Error:', err);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Product Images Debug</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4 text-sm">
          <div>
            <strong>Product ID:</strong> {productId}
          </div>
          {rawData && (
            <>
              <div>
                <strong>Image (single):</strong> 
                <div className="bg-gray-100 p-2 mt-1 rounded">{rawData.image || 'null'}</div>
              </div>
              <div>
                <strong>Images (array) - Type:</strong> {typeof rawData.images}
                <div className="bg-gray-100 p-2 mt-1 rounded break-all">
                  {JSON.stringify(rawData.images, null, 2)}
                </div>
              </div>
              {productData?.parsedImages && (
                <div>
                  <strong>Parsed Images Array:</strong>
                  <div className="space-y-2 mt-2">
                    {productData.parsedImages.map((img: string, i: number) => (
                      <div key={i} className="flex items-center space-x-2">
                        <span className="text-xs bg-blue-100 px-2 py-1 rounded">{i + 1}</span>
                        <img src={img} alt={`Image ${i + 1}`} className="h-16 w-16 object-cover rounded" />
                        <span className="text-xs break-all flex-1">{img}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

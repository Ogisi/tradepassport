import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { RefreshCw } from 'lucide-react';

export function DatabaseDebugger() {
  const [results, setResults] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const runTests = async () => {
    setLoading(true);
    const testResults: any = {};

    try {
      const { supabase } = await import('../lib/supabaseClient');

      // Test 1: Check products with multiple images
      const { data: products, error: prodError } = await supabase
        .from('products')
        .select('id, name, image, images')
        .limit(5);

      testResults.products = {
        count: products?.length || 0,
        error: prodError?.message || null,
        sample: products?.[0] || null,
        imagesField: products?.[0] ? {
          type: typeof products[0].images,
          isArray: Array.isArray(products[0].images),
          value: products[0].images
        } : null
      };

      // Test 2: Check reviews
      const { data: reviews, error: revError } = await supabase
        .from('reviews')
        .select(`
          *,
          users (
            first_name,
            last_name,
            email
          )
        `)
        .limit(5);

      testResults.reviews = {
        count: reviews?.length || 0,
        error: revError?.message || null,
        sample: reviews?.[0] || null
      };

      // Test 3: Check bank accounts
      const { data: bankAccounts, error: bankError } = await supabase
        .from('seller_bank_accounts')
        .select(`
          *,
          seller:users!seller_id (
            first_name,
            last_name,
            email
          )
        `)
        .limit(5);

      testResults.bankAccounts = {
        count: bankAccounts?.length || 0,
        error: bankError?.message || null,
        sample: bankAccounts?.[0] || null
      };

      // Test 4: Check transactions (order_items)
      const { data: transactions, error: transError } = await supabase
        .from('order_items')
        .select('*')
        .limit(5);

      testResults.transactions = {
        count: transactions?.length || 0,
        error: transError?.message || null,
        sample: transactions?.[0] || null
      };

      setResults(testResults);
    } catch (error) {
      testResults.error = error instanceof Error ? error.message : 'Unknown error';
      setResults(testResults);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="m-4">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Database Debugger</CardTitle>
          <Button onClick={runTests} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Run Tests
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {results && (
          <div className="space-y-4">
            <div className="border rounded p-3">
              <h3 className="font-bold mb-2">Products Test</h3>
              <div className="text-sm space-y-1">
                <div>Count: {results.products.count}</div>
                {results.products.error && (
                  <div className="text-red-600">Error: {results.products.error}</div>
                )}
                {results.products.imagesField && (
                  <div className="bg-gray-100 p-2 mt-2 rounded">
                    <div>Images Type: {results.products.imagesField.type}</div>
                    <div>Is Array: {results.products.imagesField.isArray ? 'Yes' : 'No'}</div>
                    <div>Value: {JSON.stringify(results.products.imagesField.value)}</div>
                  </div>
                )}
              </div>
            </div>

            <div className="border rounded p-3">
              <h3 className="font-bold mb-2">Reviews Test</h3>
              <div className="text-sm space-y-1">
                <div>Count: {results.reviews.count}</div>
                {results.reviews.error && (
                  <div className="text-red-600">Error: {results.reviews.error}</div>
                )}
                {results.reviews.sample && (
                  <div className="bg-gray-100 p-2 mt-2 rounded text-xs">
                    <pre>{JSON.stringify(results.reviews.sample, null, 2)}</pre>
                  </div>
                )}
              </div>
            </div>

            <div className="border rounded p-3">
              <h3 className="font-bold mb-2">Bank Accounts Test</h3>
              <div className="text-sm space-y-1">
                <div>Count: {results.bankAccounts.count}</div>
                {results.bankAccounts.error && (
                  <div className="text-red-600">Error: {results.bankAccounts.error}</div>
                )}
                {results.bankAccounts.sample && (
                  <div className="bg-gray-100 p-2 mt-2 rounded text-xs">
                    <pre>{JSON.stringify(results.bankAccounts.sample, null, 2)}</pre>
                  </div>
                )}
              </div>
            </div>

            <div className="border rounded p-3">
              <h3 className="font-bold mb-2">Transactions Test</h3>
              <div className="text-sm space-y-1">
                <div>Count: {results.transactions.count}</div>
                {results.transactions.error && (
                  <div className="text-red-600">Error: {results.transactions.error}</div>
                )}
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

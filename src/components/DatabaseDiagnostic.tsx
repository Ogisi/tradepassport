import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { AlertCircle, CheckCircle, XCircle, Loader2, Database, Server } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

export function DatabaseDiagnostic() {
  const [testing, setTesting] = useState(false);
  const [results, setResults] = useState<any>({});

  const runDiagnostics = async () => {
    setTesting(true);
    const diagnostics: any = {};

    try {
      // Test 1: Check Supabase configuration
      diagnostics.config = {
        projectId: projectId ? '✅ Set' : '❌ Missing',
        publicAnonKey: publicAnonKey ? '✅ Set' : '❌ Missing',
        projectIdValue: projectId || 'NOT SET',
        publicAnonKeyPreview: publicAnonKey ? publicAnonKey.substring(0, 20) + '...' : 'NOT SET'
      };

      // Test 2: Check REST API endpoint
      const SUPABASE_URL = `https://${projectId}.supabase.co`;
      diagnostics.restEndpoint = {
        url: `${SUPABASE_URL}/rest/v1`,
        status: 'Testing...'
      };

      try {
        const healthCheck = await fetch(`${SUPABASE_URL}/rest/v1/`, {
          headers: {
            'apikey': publicAnonKey,
            'Authorization': `Bearer ${publicAnonKey}`
          }
        });
        diagnostics.restEndpoint.status = healthCheck.ok ? '✅ Accessible' : `❌ HTTP ${healthCheck.status}`;
        diagnostics.restEndpoint.statusCode = healthCheck.status;
      } catch (error) {
        diagnostics.restEndpoint.status = '❌ Network error';
        diagnostics.restEndpoint.error = error instanceof Error ? error.message : String(error);
      }

      // Test 3: Test products table with anon key
      diagnostics.productsTableAnon = {
        status: 'Testing...'
      };
      
      try {
        const response = await fetch(`${SUPABASE_URL}/rest/v1/products?select=*&limit=1`, {
          headers: {
            'apikey': publicAnonKey,
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          }
        });
        
        diagnostics.productsTableAnon.statusCode = response.status;
        diagnostics.productsTableAnon.statusText = response.statusText;
        
        if (response.ok) {
          const data = await response.json();
          diagnostics.productsTableAnon.status = '✅ Readable';
          diagnostics.productsTableAnon.recordCount = Array.isArray(data) ? data.length : 0;
        } else {
          const errorText = await response.text();
          diagnostics.productsTableAnon.status = `❌ Error ${response.status}`;
          diagnostics.productsTableAnon.error = errorText;
        }
      } catch (error) {
        diagnostics.productsTableAnon.status = '❌ Failed';
        diagnostics.productsTableAnon.error = error instanceof Error ? error.message : String(error);
      }

      // Test 4: Test pending products query
      diagnostics.pendingProducts = {
        status: 'Testing...'
      };
      
      try {
        const response = await fetch(`${SUPABASE_URL}/rest/v1/products?status=eq.pending&select=*&order=created_at.desc`, {
          headers: {
            'apikey': publicAnonKey,
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          }
        });
        
        if (response.ok) {
          const data = await response.json();
          diagnostics.pendingProducts.status = '✅ Success';
          diagnostics.pendingProducts.count = Array.isArray(data) ? data.length : 0;
          diagnostics.pendingProducts.data = data;
        } else {
          const errorText = await response.text();
          diagnostics.pendingProducts.status = '❌ Error';
          diagnostics.pendingProducts.error = errorText;
        }
      } catch (error) {
        diagnostics.pendingProducts.status = '❌ Exception';
        diagnostics.pendingProducts.error = error instanceof Error ? error.message : String(error);
      }

      // Test 5: Test published products query
      diagnostics.publishedProducts = {
        status: 'Testing...'
      };
      
      try {
        const response = await fetch(`${SUPABASE_URL}/rest/v1/products?status=eq.published&select=*&limit=10`, {
          headers: {
            'apikey': publicAnonKey,
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          }
        });
        
        if (response.ok) {
          const data = await response.json();
          diagnostics.publishedProducts.status = '✅ Success';
          diagnostics.publishedProducts.count = Array.isArray(data) ? data.length : 0;
        } else {
          const errorText = await response.text();
          diagnostics.publishedProducts.status = '❌ Error';
          diagnostics.publishedProducts.error = errorText;
        }
      } catch (error) {
        diagnostics.publishedProducts.status = '❌ Exception';
        diagnostics.publishedProducts.error = error instanceof Error ? error.message : String(error);
      }

      // Test 6: Check auth token
      const authToken = localStorage.getItem('authToken');
      diagnostics.authToken = {
        exists: authToken ? '✅ Present' : '❌ Missing',
        value: authToken ? authToken.substring(0, 30) + '...' : 'NOT SET',
        isMock: authToken?.includes('mock') ? '⚠️ Yes (development mode)' : '✅ No (real token)'
      };

      // Test 7: Test users table
      diagnostics.usersTable = {
        status: 'Testing...'
      };
      
      try {
        const response = await fetch(`${SUPABASE_URL}/rest/v1/users?select=id,email,is_admin&limit=5`, {
          headers: {
            'apikey': publicAnonKey,
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          }
        });
        
        if (response.ok) {
          const data = await response.json();
          diagnostics.usersTable.status = '✅ Readable';
          diagnostics.usersTable.userCount = Array.isArray(data) ? data.length : 0;
          diagnostics.usersTable.adminCount = Array.isArray(data) ? data.filter((u: any) => u.is_admin).length : 0;
        } else {
          const errorText = await response.text();
          diagnostics.usersTable.status = `❌ Error ${response.status}`;
          diagnostics.usersTable.error = errorText;
        }
      } catch (error) {
        diagnostics.usersTable.status = '❌ Failed';
        diagnostics.usersTable.error = error instanceof Error ? error.message : String(error);
      }

      setResults(diagnostics);
    } catch (error) {
      console.error('Diagnostic error:', error);
    } finally {
      setTesting(false);
    }
  };

  const renderResult = (label: string, value: any) => {
    const isSuccess = typeof value === 'string' && value.startsWith('✅');
    const isError = typeof value === 'string' && (value.startsWith('❌') || value.startsWith('⚠️'));
    
    return (
      <div className="flex justify-between py-2 border-b border-gray-100">
        <span className="text-sm font-medium">{label}:</span>
        <span className={`text-sm ${isSuccess ? 'text-green-600' : isError ? 'text-red-600' : 'text-gray-700'}`}>
          {typeof value === 'object' ? JSON.stringify(value) : String(value)}
        </span>
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Database className="h-5 w-5" />
            <span>Database Connection Diagnostics</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-900">
              <strong>🔍 This tool will help identify database connection issues</strong><br />
              Click the button below to run a series of tests on your Supabase connection.
            </p>
          </div>

          <Button
            onClick={runDiagnostics}
            disabled={testing}
            className="w-full bg-[#2d5016] hover:bg-[#1f3810]"
          >
            {testing ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Running Diagnostics...
              </>
            ) : (
              <>
                <Server className="h-4 w-4 mr-2" />
                Run Diagnostics
              </>
            )}
          </Button>

          {Object.keys(results).length > 0 && (
            <div className="space-y-4 mt-6">
              <h3 className="font-semibold text-lg">Diagnostic Results</h3>

              {/* Configuration */}
              {results.config && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">1. Supabase Configuration</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-1">
                    {renderResult('Project ID', results.config.projectId)}
                    {renderResult('Project ID Value', results.config.projectIdValue)}
                    {renderResult('Public Anon Key', results.config.publicAnonKey)}
                    {renderResult('Key Preview', results.config.publicAnonKeyPreview)}
                  </CardContent>
                </Card>
              )}

              {/* REST Endpoint */}
              {results.restEndpoint && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">2. REST API Endpoint</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-1">
                    {renderResult('URL', results.restEndpoint.url)}
                    {renderResult('Status', results.restEndpoint.status)}
                    {results.restEndpoint.statusCode && renderResult('HTTP Code', results.restEndpoint.statusCode)}
                    {results.restEndpoint.error && renderResult('Error', results.restEndpoint.error)}
                  </CardContent>
                </Card>
              )}

              {/* Auth Token */}
              {results.authToken && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">3. Authentication Token</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-1">
                    {renderResult('Token Exists', results.authToken.exists)}
                    {renderResult('Token Value', results.authToken.value)}
                    {renderResult('Is Mock Token', results.authToken.isMock)}
                  </CardContent>
                </Card>
              )}

              {/* Products Table (Anon) */}
              {results.productsTableAnon && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">4. Products Table (Anonymous Access)</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-1">
                    {renderResult('Status', results.productsTableAnon.status)}
                    {results.productsTableAnon.statusCode && renderResult('HTTP Code', results.productsTableAnon.statusCode)}
                    {results.productsTableAnon.recordCount !== undefined && renderResult('Records Found', results.productsTableAnon.recordCount)}
                    {results.productsTableAnon.error && (
                      <div className="mt-2 p-2 bg-red-50 rounded text-xs text-red-800 break-all">
                        <strong>Error:</strong> {results.productsTableAnon.error}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Pending Products */}
              {results.pendingProducts && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">5. Pending Products Query</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-1">
                    {renderResult('Status', results.pendingProducts.status)}
                    {results.pendingProducts.count !== undefined && renderResult('Pending Count', results.pendingProducts.count)}
                    {results.pendingProducts.error && (
                      <div className="mt-2 p-2 bg-red-50 rounded text-xs text-red-800 break-all">
                        <strong>Error:</strong> {String(results.pendingProducts.error)}
                      </div>
                    )}
                    {results.pendingProducts.data && results.pendingProducts.data.length > 0 && (
                      <div className="mt-2 p-2 bg-green-50 rounded text-xs">
                        <strong>Sample Product:</strong>
                        <pre className="mt-1 overflow-auto">{JSON.stringify(results.pendingProducts.data[0], null, 2)}</pre>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Published Products */}
              {results.publishedProducts && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">6. Published Products Query</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-1">
                    {renderResult('Status', results.publishedProducts.status)}
                    {results.publishedProducts.count !== undefined && renderResult('Published Count', results.publishedProducts.count)}
                    {results.publishedProducts.error && (
                      <div className="mt-2 p-2 bg-red-50 rounded text-xs text-red-800 break-all">
                        <strong>Error:</strong> {String(results.publishedProducts.error)}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Users Table */}
              {results.usersTable && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">7. Users Table</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-1">
                    {renderResult('Status', results.usersTable.status)}
                    {results.usersTable.userCount !== undefined && renderResult('Total Users', results.usersTable.userCount)}
                    {results.usersTable.adminCount !== undefined && renderResult('Admin Users', results.usersTable.adminCount)}
                    {results.usersTable.error && (
                      <div className="mt-2 p-2 bg-red-50 rounded text-xs text-red-800 break-all">
                        <strong>Error:</strong> {results.usersTable.error}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Recommendations */}
              <Card className="bg-yellow-50 border-yellow-200">
                <CardHeader>
                  <CardTitle className="text-base">💡 Recommendations</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  {!results.config?.projectId?.startsWith('✅') && (
                    <p className="text-yellow-800">❌ Project ID is not configured. Check /utils/supabase/info.tsx</p>
                  )}
                  {!results.config?.publicAnonKey?.startsWith('✅') && (
                    <p className="text-yellow-800">❌ Public Anon Key is not configured. Check /utils/supabase/info.tsx</p>
                  )}
                  {results.restEndpoint?.status?.startsWith('❌') && (
                    <p className="text-yellow-800">❌ Cannot reach Supabase REST API. Check your internet connection and Supabase project status.</p>
                  )}
                  {results.productsTableAnon?.error?.includes('relation') && (
                    <p className="text-yellow-800">❌ Products table doesn't exist. Run the SQL schema in Supabase SQL Editor.</p>
                  )}
                  {results.usersTable?.adminCount === 0 && (
                    <p className="text-yellow-800">⚠️ No admin users found. Create an admin user or update an existing user with is_admin=true</p>
                  )}
                  {results.pendingProducts?.status?.startsWith('✅') && results.pendingProducts?.count === 0 && (
                    <p className="text-green-800">✅ Database is working! No pending products to approve. Create a product to test approval system.</p>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

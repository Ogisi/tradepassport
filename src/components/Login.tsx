import React, { useState } from 'react';
import { Mail, Lock, Eye, EyeOff, Globe, Facebook, Chrome } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Separator } from './ui/separator';
import { Checkbox } from './ui/checkbox';
import { useAuth } from '../lib/AuthContext';
import { toast } from 'sonner@2.0.3';

interface LoginProps {
  onPageChange: (page: string) => void;
}

export function Login({ onPageChange }: LoginProps) {
  const { login, register, loginWithProvider, loading } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    isSeller: false,
    rememberMe: false
  });

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!formData.email || !formData.password) {
      toast.error('Please fill in all required fields');
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast.error('Please enter a valid email address');
      return;
    }

    // Password validation for signup
    if (!isLogin) {
      if (formData.password.length < 8) {
        toast.error('Password must be at least 8 characters long');
        return;
      }
      
      // Check for password strength
      const hasUpperCase = /[A-Z]/.test(formData.password);
      const hasLowerCase = /[a-z]/.test(formData.password);
      const hasNumber = /\d/.test(formData.password);
      const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(formData.password);
      
      if (!hasUpperCase || !hasLowerCase || !hasNumber) {
        toast.error('Password must contain uppercase, lowercase, and numbers');
        return;
      }
    }
    
    try {
      if (isLogin) {
        // Login logic
        await login(formData.email, formData.password);
        toast.success('Welcome back!');
        onPageChange('home');
      } else {
        // Registration validation
        if (!formData.firstName || !formData.lastName) {
          toast.error('Please enter your first and last name');
          return;
        }

        if (formData.password !== formData.confirmPassword) {
          toast.error('Passwords do not match');
          return;
        }
        
        await register({
          email: formData.email,
          password: formData.password,
          firstName: formData.firstName,
          lastName: formData.lastName,
          isSeller: formData.isSeller
        });
        
        toast.success('Account created successfully!');
        
        // Redirect based on user type
        if (formData.isSeller) {
          toast.info('Complete your seller profile to start selling');
          onPageChange('sell'); // Go to seller onboarding
        } else {
          onPageChange('home'); // Regular users go to home
        }
      }
    } catch (error: any) {
      console.error('Auth error:', error);
      
      let errorMessage = error?.message || (isLogin ? 'Invalid email or password' : 'Registration failed');
      
      // Provide more helpful error messages
      if (errorMessage.includes('user profile') || errorMessage.includes('Failed to load')) {
        errorMessage = 'Account setup incomplete. Please go to ?page=emergency-fix to complete setup.';
        toast.error(errorMessage, {
          duration: 10000,
          action: {
            label: 'Fix Now',
            onClick: () => onPageChange('emergency-fix'),
          },
        });
      } else {
        toast.error(errorMessage);
      }
    }
  };

  const handleOAuthLogin = async (provider: 'google' | 'facebook') => {
    try {
      await loginWithProvider(provider);
      toast.info(`Redirecting to ${provider} for authentication...`);
    } catch (error: any) {
      console.error(`${provider} login error:`, error);
      
      // Provide user-friendly error messages
      let errorMessage = `${provider} authentication failed`;
      
      if (error?.message?.includes('not enabled')) {
        errorMessage = `${provider.charAt(0).toUpperCase() + provider.slice(1)} login is currently unavailable. Please use email login or contact support.`;
      } else if (error?.message) {
        errorMessage = error.message;
      }
      
      toast.error(errorMessage);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f5f3f0] to-white flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Globe className="h-10 w-10 text-[#2d5016]" />
            <span className="text-2xl font-bold text-[#2d5016]">TradePassport</span>
          </div>
          <p className="text-gray-600">
            {isLogin ? 'Welcome back!' : 'Join our community of African entrepreneurs'}
          </p>
        </div>

        <Card className="shadow-lg">
          <CardHeader className="space-y-1 text-center">
            <CardTitle className="text-2xl font-bold">
              {isLogin ? 'Sign In' : 'Create Account'}
            </CardTitle>
            <p className="text-gray-600">
              {isLogin 
                ? 'Enter your credentials to access your account' 
                : 'Start selling African products to the world'
              }
            </p>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {/* Social Login - Note: OAuth providers must be enabled in Supabase Dashboard */}
            {/* See OAUTH_SETUP_GUIDE.md for setup instructions */}
            <div className="space-y-3">
              <Button 
                variant="outline" 
                className="w-full" 
                type="button"
                onClick={() => handleOAuthLogin('google')}
                disabled={loading}
              >
                <Chrome className="h-5 w-5 mr-2" />
                Continue with Google
              </Button>
              <Button 
                variant="outline" 
                className="w-full" 
                type="button"
                onClick={() => handleOAuthLogin('facebook')}
                disabled={loading}
              >
                <Facebook className="h-5 w-5 mr-2" />
                Continue with Facebook
              </Button>
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <Separator />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-gray-500">Or continue with email</span>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First Name</Label>
                    <Input
                      id="firstName"
                      type="text"
                      placeholder="John"
                      value={formData.firstName}
                      onChange={(e) => handleInputChange('firstName', e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input
                      id="lastName"
                      type="text"
                      placeholder="Doe"
                      value={formData.lastName}
                      onChange={(e) => handleInputChange('lastName', e.target.value)}
                      required
                    />
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="john@example.com"
                    className="pl-10"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    className="pl-10 pr-10"
                    value={formData.password}
                    onChange={(e) => handleInputChange('password', e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {!isLogin && (
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      id="confirmPassword"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      className="pl-10"
                      value={formData.confirmPassword}
                      onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                      required
                    />
                  </div>
                </div>
              )}

              {isLogin && (
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="rememberMe"
                      checked={formData.rememberMe}
                      onCheckedChange={(checked) => handleInputChange('rememberMe', checked as boolean)}
                    />
                    <Label htmlFor="rememberMe" className="text-sm cursor-pointer">
                      Remember me
                    </Label>
                  </div>
                  <button
                    type="button"
                    className="text-sm text-[#2d5016] hover:underline"
                    onClick={() => {/* Handle forgot password */}}
                  >
                    Forgot password?
                  </button>
                </div>
              )}

              <Button
                type="submit"
                className="w-full bg-[#2d5016] hover:bg-[#1f3810] text-white"
                size="lg"
                disabled={loading}
              >
                {loading ? 'Please wait...' : (isLogin ? 'Sign In' : 'Create Account')}
              </Button>
            </form>

            {!isLogin && (
              <div className="text-xs text-gray-600 text-center">
                By creating an account, you agree to our{' '}
                <a href="#" className="text-[#2d5016] hover:underline">Terms of Service</a>
                {' '}and{' '}
                <a href="#" className="text-[#2d5016] hover:underline">Privacy Policy</a>
              </div>
            )}

            <Separator />

            <div className="text-center">
              <span className="text-gray-600">
                {isLogin ? "Don't have an account?" : "Already have an account?"}
              </span>
              <button
                type="button"
                onClick={() => setIsLogin(!isLogin)}
                className="ml-2 text-[#2d5016] hover:underline font-medium"
              >
                {isLogin ? 'Sign up' : 'Sign in'}
              </button>
            </div>
          </CardContent>
        </Card>

        {/* Back to Home */}
        <div className="text-center mt-6">
          <button
            onClick={() => onPageChange('home')}
            className="text-gray-600 hover:text-[#2d5016] transition-colors"
          >
            ← Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}
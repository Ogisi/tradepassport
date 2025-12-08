import React from 'react';
import { Heart, Globe, Users, Target, Award, Truck } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface AboutProps {
  onPageChange?: (page: string) => void;
}

export function About({ onPageChange }: AboutProps) {
  const values = [
    {
      icon: Heart,
      title: 'Authentic Products',
      description: 'We work directly with verified African artisans to ensure every product is authentic and of the highest quality.'
    },
    {
      icon: Globe,
      title: 'Global Reach',
      description: 'Connecting African entrepreneurs with customers worldwide, breaking down barriers to international trade.'
    },
    {
      icon: Users,
      title: 'Community First',
      description: 'We prioritize fair trade practices and ensure artisans receive fair compensation for their incredible work.'
    },
    {
      icon: Target,
      title: 'Sustainable Impact',
      description: 'Supporting traditional crafts and sustainable practices that preserve African cultural heritage.'
    }
  ];

  const stats = [
    { number: '10K+', label: 'Artisans Supported' },
    { number: '150+', label: 'Countries Served' },
    { number: '$2M+', label: 'Revenue to Artisans' },
    { number: '50K+', label: 'Happy Customers' }
  ];

  const team = [
    {
      name: 'Amara Okafor',
      role: 'CEO & Founder',
      image: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=400',
      bio: 'Born in Lagos, Amara has dedicated her career to connecting African artisans with global markets.'
    },
    {
      name: 'Kofi Asante',
      role: 'Head of Artisan Relations',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400',
      bio: 'With deep roots in Ghana\'s textile industry, Kofi ensures authentic partnerships with local artisans.'
    },
    {
      name: 'Fatima Al-Rashid',
      role: 'Chief Technology Officer',
      image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400',
      bio: 'A tech visionary from Morocco, Fatima leads our platform development and innovation efforts.'
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[500px] bg-gradient-to-r from-[#2d5016] to-[#1f3810] text-white overflow-hidden">
        <div className="absolute inset-0">
          <ImageWithFallback
            src="https://images.unsplash.com/photo-1758188408858-0f5389c35f50?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhZnJpY2FuJTIwdGV4dGlsZXMlMjBjb2xvcmZ1bCUyMHBhdHRlcm5zfGVufDF8fHx8MTc1OTM0Mzk1M3ww&ixlib=rb-4.1.0&q=80&w=1080"
            alt="African textiles"
            className="w-full h-full object-cover opacity-30"
          />
        </div>
        <div className="relative z-10 container mx-auto px-4 h-full flex items-center">
          <div className="max-w-3xl">
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              Empowering African Entrepreneurs
            </h1>
            <p className="text-xl text-gray-200 leading-relaxed">
              TradePassport was born from a simple belief: that the incredible talent and 
              craftsmanship of African artisans deserves a global stage. We're more than 
              a marketplace – we're a bridge connecting cultures, supporting communities, 
              and celebrating the rich heritage of Africa.
            </p>
          </div>
        </div>
      </section>

      {/* Mission Statement */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold text-[#2d5016] mb-8">Our Mission</h2>
          <p className="text-xl text-gray-700 max-w-4xl mx-auto leading-relaxed">
            To create sustainable economic opportunities for African artisans by providing 
            them with access to global markets, while celebrating and preserving traditional 
            craftsmanship for future generations. Every purchase on TradePassport directly 
            supports local communities and empowers entrepreneurs across the continent.
          </p>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 bg-[#f5f3f0]">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-[#2d5016] mb-4">Our Values</h2>
            <p className="text-xl text-gray-600">
              The principles that guide everything we do
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <Card key={index} className="text-center h-full">
                <CardContent className="p-8">
                  <value.icon className="h-16 w-16 text-[#2d5016] mx-auto mb-6" />
                  <h3 className="text-xl font-bold mb-4">{value.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{value.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-[#2d5016] text-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4">Our Impact</h2>
            <p className="text-xl text-gray-200">
              Numbers that reflect our commitment to African artisans
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-4xl md:text-5xl font-bold text-[#d2691e] mb-2">
                  {stat.number}
                </div>
                <div className="text-gray-200">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-[#2d5016] mb-4">Our Leadership Team</h2>
            <p className="text-xl text-gray-600">
              Passionate leaders driving change across Africa
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {team.map((member, index) => (
              <Card key={index} className="text-center">
                <CardContent className="p-8">
                  <div className="w-32 h-32 rounded-full mx-auto mb-6 overflow-hidden">
                    <ImageWithFallback
                      src={member.image}
                      alt={member.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <h3 className="text-xl font-bold text-[#2d5016] mb-2">{member.name}</h3>
                  <p className="text-[#d2691e] font-medium mb-4">{member.role}</p>
                  <p className="text-gray-600 leading-relaxed">{member.bio}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How We Work */}
      <section className="py-16 bg-[#f5f3f0]">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-[#2d5016] mb-4">How We Work</h2>
            <p className="text-xl text-gray-600">
              Our process ensures quality, authenticity, and fair trade
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-[#2d5016] text-white rounded-full flex items-center justify-center mx-auto mb-6">
                <Users className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold mb-4">Partner with Artisans</h3>
              <p className="text-gray-600">
                We work directly with verified artisans and cooperatives across Africa, 
                ensuring authentic products and fair compensation.
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-[#d2691e] text-white rounded-full flex items-center justify-center mx-auto mb-6">
                <Award className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold mb-4">Quality Assurance</h3>
              <p className="text-gray-600">
                Every product is carefully curated and quality-checked before being 
                featured on our platform to ensure customer satisfaction.
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-[#2d5016] text-white rounded-full flex items-center justify-center mx-auto mb-6">
                <Truck className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold mb-4">Global Delivery</h3>
              <p className="text-gray-600">
                We handle international shipping and logistics, making it easy for 
                customers worldwide to receive authentic African products.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-16 bg-gradient-to-r from-[#2d5016] to-[#1f3810] text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-6">Join Our Mission</h2>
          <p className="text-xl text-gray-200 mb-8 max-w-2xl mx-auto">
            Whether you're an artisan looking to reach global markets or a customer 
            seeking authentic African products, we'd love to have you as part of our community.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="bg-[#d2691e] hover:bg-[#b8591a] text-white px-8 py-3 rounded-lg font-medium transition-colors">
              Start Selling
            </button>
            <button className="border border-white text-white hover:bg-white hover:text-[#2d5016] px-8 py-3 rounded-lg font-medium transition-colors">
              Shop Products
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
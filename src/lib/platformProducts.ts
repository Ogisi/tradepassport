// Platform products seed data for TradePassport
// These are demonstration products to show investors the platform's capabilities

import { supabase } from './supabaseClient';

export const seedPlatformProducts = async (adminUserId: string) => {
  console.log('🌱 Seeding platform products...');
  
  const products = [
    // MARKETPLACE PRODUCTS - Physical Goods
    
    // Textiles & Fashion
    {
      name: 'Authentic Kente Cloth - Royal Collection',
      description: 'Handwoven traditional Kente cloth from Ghana. Made by master weavers using authentic techniques passed down through generations. Features vibrant royal blue and gold patterns.',
      price: 24500,
      category: 'textiles',
      product_type: 'physical',
      images: ['https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800'],
      stock: 15,
      seller_id: adminUserId,
      status: 'pending',
      tags: ['kente', 'ghana', 'traditional', 'textiles', 'royal']
    },
    {
      name: 'Ankara Print Fabric Bundle - 6 Yards',
      description: 'Premium quality Ankara wax print fabric. Perfect for creating traditional and modern African wear. Vibrant colors that don\'t fade.',
      price: 8900,
      category: 'textiles',
      product_type: 'physical',
      images: ['https://images.unsplash.com/photo-1566206091558-7f218b696731?w=800'],
      stock: 50,
      seller_id: adminUserId,
      status: 'pending',
      tags: ['ankara', 'fabric', 'wax print', 'fashion']
    },
    {
      name: 'Adire Indigo Tie-Dye Fabric',
      description: 'Traditional Nigerian Adire cloth featuring intricate indigo patterns. Each piece is unique and handcrafted by skilled artisans.',
      price: 12000,
      category: 'textiles',
      product_type: 'physical',
      images: ['https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=800'],
      stock: 25,
      seller_id: adminUserId,
      status: 'pending',
      tags: ['adire', 'nigeria', 'tie-dye', 'indigo', 'traditional']
    },
    {
      name: 'Mudcloth Fabric - Authentic Mali Bogolan',
      description: 'Genuine Bogolan mudcloth from Mali. Hand-dyed using traditional mud fermentation techniques. Perfect for home decor and fashion.',
      price: 15600,
      category: 'textiles',
      product_type: 'physical',
      images: ['https://images.unsplash.com/photo-1581546611297-8bb2e98ac7c1?w=800'],
      stock: 20,
      seller_id: adminUserId,
      status: 'pending',
      tags: ['mudcloth', 'mali', 'bogolan', 'traditional']
    },
    {
      name: 'African Print Dashiki Shirt - Unisex',
      description: 'Beautiful ready-to-wear dashiki shirt featuring authentic African prints. Available in multiple sizes. Comfortable and stylish.',
      price: 6500,
      category: 'textiles',
      product_type: 'physical',
      images: ['https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=800'],
      stock: 100,
      seller_id: adminUserId,
      status: 'pending',
      tags: ['dashiki', 'shirt', 'fashion', 'unisex', 'ready-to-wear']
    },
    
    // Agricultural Products
    {
      name: 'Premium Cocoa Beans - Ghana Origin (5kg)',
      description: 'Top quality cocoa beans from Ghana\'s finest plantations. Perfect for chocolate making, baking, and beverages. Rich flavor and aroma.',
      price: 18500,
      category: 'agriculture',
      product_type: 'physical',
      images: ['https://images.unsplash.com/photo-1511381939415-e44015466834?w=800'],
      stock: 200,
      seller_id: adminUserId,
      status: 'pending',
      tags: ['cocoa', 'ghana', 'chocolate', 'beans', 'organic']
    },
    {
      name: 'Raw Cashew Nuts - Premium Grade (2kg)',
      description: 'Freshly harvested cashew nuts from West African farms. High quality, natural, and nutritious. Perfect for snacking or cooking.',
      price: 12500,
      category: 'agriculture',
      product_type: 'physical',
      images: ['https://images.unsplash.com/photo-1620790810775-ffb3679c1c47?w=800'],
      stock: 150,
      seller_id: adminUserId,
      status: 'pending',
      tags: ['cashew', 'nuts', 'organic', 'healthy', 'snacks']
    },
    {
      name: 'Shea Butter - Unrefined & Organic (1kg)',
      description: 'Pure unrefined shea butter from Ghana. Rich in vitamins and perfect for skincare. No chemicals or additives.',
      price: 8900,
      category: 'agriculture',
      product_type: 'physical',
      images: ['https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=800'],
      stock: 80,
      seller_id: adminUserId,
      status: 'pending',
      tags: ['shea butter', 'organic', 'skincare', 'natural', 'ghana']
    },
    {
      name: 'African Black Soap - Traditional Recipe (500g)',
      description: 'Authentic African black soap made from plantain skin ash, palm kernel oil, and shea butter. Great for all skin types.',
      price: 4500,
      category: 'agriculture',
      product_type: 'physical',
      images: ['https://images.unsplash.com/photo-1615397349754-83c83f1b3ef8?w=800'],
      stock: 120,
      seller_id: adminUserId,
      status: 'pending',
      tags: ['black soap', 'skincare', 'natural', 'traditional']
    },
    {
      name: 'Hibiscus Flowers - Dried (500g)',
      description: 'Premium quality dried hibiscus flowers (Zobo). Perfect for making refreshing hibiscus tea. Rich in antioxidants.',
      price: 3200,
      category: 'agriculture',
      product_type: 'physical',
      images: ['https://images.unsplash.com/photo-1563822249548-9a72b6d9cbb5?w=800'],
      stock: 100,
      seller_id: adminUserId,
      status: 'pending',
      tags: ['hibiscus', 'zobo', 'tea', 'organic', 'health']
    },
    {
      name: 'Moringa Powder - Organic Superfood (250g)',
      description: 'Pure organic moringa powder from Nigeria. Nutrient-rich superfood packed with vitamins and minerals.',
      price: 5800,
      category: 'agriculture',
      product_type: 'physical',
      images: ['https://images.unsplash.com/photo-1505253716362-afaea1d3d1af?w=800'],
      stock: 90,
      seller_id: adminUserId,
      status: 'pending',
      tags: ['moringa', 'superfood', 'organic', 'health', 'powder']
    },
    
    // Arts & Crafts
    {
      name: 'Hand-Carved Wooden Mask - Ceremonial',
      description: 'Traditional African ceremonial mask hand-carved from mahogany. Features intricate details and authentic tribal patterns.',
      price: 28500,
      category: 'arts',
      product_type: 'physical',
      images: ['https://images.unsplash.com/photo-1582735689369-4fe89db7114c?w=800'],
      stock: 12,
      seller_id: adminUserId,
      status: 'pending',
      tags: ['mask', 'carved', 'traditional', 'art', 'ceremonial']
    },
    {
      name: 'Traditional Pottery Set - Handmade',
      description: 'Beautiful set of 6 traditional clay pots handmade by Nigerian artisans. Perfect for cooking or decoration.',
      price: 15000,
      category: 'arts',
      product_type: 'physical',
      images: ['https://images.unsplash.com/photo-1610701596007-11502861dcfa?w=800'],
      stock: 30,
      seller_id: adminUserId,
      status: 'pending',
      tags: ['pottery', 'handmade', 'clay', 'traditional', 'cookware']
    },
    {
      name: 'Beaded Jewelry Set - Maasai Design',
      description: 'Stunning handmade beaded jewelry set featuring traditional Maasai patterns. Includes necklace, bracelet, and earrings.',
      price: 9800,
      category: 'arts',
      product_type: 'physical',
      images: ['https://images.unsplash.com/photo-1611085583191-a3b181a88401?w=800'],
      stock: 45,
      seller_id: adminUserId,
      status: 'pending',
      tags: ['jewelry', 'beaded', 'maasai', 'handmade', 'traditional']
    },
    {
      name: 'Woven Basket Set - Ghana',
      description: 'Set of 3 handwoven baskets from Ghana. Made from sustainable elephant grass. Perfect for storage or market shopping.',
      price: 7200,
      category: 'arts',
      product_type: 'physical',
      images: ['https://images.unsplash.com/photo-1590736969955-71cc94901144?w=800'],
      stock: 60,
      seller_id: adminUserId,
      status: 'pending',
      tags: ['basket', 'woven', 'ghana', 'sustainable', 'handmade']
    },
    {
      name: 'African Djembe Drum - Professional',
      description: 'Professional quality djembe drum hand-carved from solid hardwood. Goat skin head produces rich, authentic sounds.',
      price: 35000,
      category: 'arts',
      product_type: 'physical',
      images: ['https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=800'],
      stock: 15,
      seller_id: adminUserId,
      status: 'pending',
      tags: ['djembe', 'drum', 'music', 'traditional', 'instrument']
    },
    {
      name: 'Bronze Sculpture - African Wildlife',
      description: 'Handcrafted bronze sculpture of African elephant. Limited edition piece by renowned Kenyan artist.',
      price: 125000,
      category: 'arts',
      product_type: 'physical',
      images: ['https://images.unsplash.com/photo-1580274455191-1c62238fa333?w=800'],
      stock: 5,
      seller_id: adminUserId,
      status: 'pending',
      tags: ['sculpture', 'bronze', 'art', 'wildlife', 'limited edition']
    },
    
    // Home & Decor
    {
      name: 'African Print Cushion Covers - Set of 4',
      description: 'Vibrant African print cushion covers made from premium Ankara fabric. Zipper closure for easy washing.',
      price: 8500,
      category: 'home',
      product_type: 'physical',
      images: ['https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800'],
      stock: 75,
      seller_id: adminUserId,
      status: 'pending',
      tags: ['cushion', 'home decor', 'ankara', 'fabric', 'prints']
    },
    {
      name: 'Hand-Painted Batik Wall Hanging',
      description: 'Large batik wall hanging featuring traditional African scenes. Hand-painted on premium cotton canvas.',
      price: 18900,
      category: 'home',
      product_type: 'physical',
      images: ['https://images.unsplash.com/photo-1513519245088-0e12902e35ca?w=800'],
      stock: 20,
      seller_id: adminUserId,
      status: 'pending',
      tags: ['batik', 'wall hanging', 'art', 'home decor', 'hand-painted']
    },
    {
      name: 'Wooden Serving Tray - Carved Design',
      description: 'Elegant wooden serving tray with intricate carved African motifs. Perfect for entertaining guests.',
      price: 12500,
      category: 'home',
      product_type: 'physical',
      images: ['https://images.unsplash.com/photo-1565183928294-7d22f0d62e8e?w=800'],
      stock: 40,
      seller_id: adminUserId,
      status: 'pending',
      tags: ['serving tray', 'wood', 'carved', 'home', 'entertaining']
    }
  ];

  // Insert products
  const results = [];
  for (const product of products) {
    try {
      const { data, error } = await supabase
        .from('products')
        .insert({
          ...product,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select();
      
      if (error) {
        console.error('❌ Error inserting product:', product.name, error);
        results.push({ product: product.name, success: false, error });
      } else {
        console.log('✅ Inserted:', product.name);
        results.push({ product: product.name, success: true, data });
      }
    } catch (err) {
      console.error('❌ Exception inserting product:', product.name, err);
      results.push({ product: product.name, success: false, error: err });
    }
  }
  
  const successCount = results.filter(r => r.success).length;
  console.log(`✅ Successfully seeded ${successCount}/${products.length} platform products`);
  
  return { results, total: products.length, success: successCount };
};

// Digital products for the platform
export const seedPlatformDigitalProducts = async (adminUserId: string) => {
  console.log('🌱 Seeding platform digital products...');
  
  const digitalProducts = [
    // Books
    {
      title: 'African Cuisine Masterclass - Complete Guide',
      description: 'Comprehensive guide to traditional and modern African cooking. Includes 200+ recipes from across the continent, cooking techniques, and ingredient guides.',
      price: 4500,
      category: 'physical_books',
      cover_image: 'https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?w=800',
      publisher_id: adminUserId,
      status: 'pending',
      format: 'pdf',
      file_size: 15.5,
      pages: 350,
      language: 'English',
      tags: ['cooking', 'african cuisine', 'recipes', 'food']
    },
    {
      title: 'History of West African Kingdoms',
      description: 'Deep dive into the rich history of West African kingdoms from ancient times to colonial period. Features Ghana, Mali, Songhai, and Benin empires.',
      price: 3800,
      category: 'physical_books',
      cover_image: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=800',
      publisher_id: adminUserId,
      status: 'pending',
      format: 'pdf',
      file_size: 12.3,
      pages: 420,
      language: 'English',
      tags: ['history', 'africa', 'kingdoms', 'education']
    },
    {
      title: 'Traditional African Medicine & Herbs',
      description: 'Comprehensive encyclopedia of traditional African medicinal plants and healing practices. Includes safety guidelines and modern applications.',
      price: 5200,
      category: 'physical_books',
      cover_image: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800',
      publisher_id: adminUserId,
      status: 'pending',
      format: 'pdf',
      file_size: 18.7,
      pages: 480,
      language: 'English',
      tags: ['medicine', 'herbs', 'traditional', 'health', 'wellness']
    },
    {
      title: 'Learn Swahili - Beginner to Advanced',
      description: 'Complete language learning course for Swahili. Includes audio pronunciation guides, grammar lessons, and practical conversations.',
      price: 6500,
      category: 'physical_books',
      cover_image: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=800',
      publisher_id: adminUserId,
      status: 'pending',
      format: 'pdf',
      file_size: 25.4,
      pages: 520,
      language: 'English',
      tags: ['language', 'swahili', 'education', 'learning']
    },
    {
      title: 'African Entrepreneurship Success Stories',
      description: 'Inspiring collection of successful African entrepreneurs and their journeys. Learn strategies and lessons from real business leaders.',
      price: 4200,
      category: 'physical_books',
      cover_image: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=800',
      publisher_id: adminUserId,
      status: 'pending',
      format: 'pdf',
      file_size: 10.2,
      pages: 280,
      language: 'English',
      tags: ['business', 'entrepreneurship', 'success', 'inspiration']
    },
    
    // Online Courses
    {
      title: 'African Drumming Masterclass',
      description: 'Learn traditional African drumming techniques from master drummers. Covers djembe, talking drum, and other percussion instruments.',
      price: 12500,
      category: 'online_courses',
      cover_image: 'https://images.unsplash.com/photo-1519892300165-cb5542fb47c7?w=800',
      publisher_id: adminUserId,
      status: 'pending',
      format: 'video',
      duration_hours: 8,
      lessons_count: 24,
      language: 'English',
      tags: ['music', 'drumming', 'traditional', 'course', 'online']
    },
    {
      title: 'Start Your African Export Business',
      description: 'Step-by-step course on starting and scaling an African export business. Covers sourcing, shipping, regulations, and marketing.',
      price: 18900,
      category: 'online_courses',
      cover_image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800',
      publisher_id: adminUserId,
      status: 'pending',
      format: 'video',
      duration_hours: 12,
      lessons_count: 36,
      language: 'English',
      tags: ['business', 'export', 'trade', 'entrepreneurship']
    },
    {
      title: 'African Fashion Design & Tailoring',
      description: 'Complete course on African fashion design and tailoring. Learn pattern making, traditional styles, and modern adaptations.',
      price: 15600,
      category: 'online_courses',
      cover_image: 'https://images.unsplash.com/photo-1558769132-cb1aea528c29?w=800',
      publisher_id: adminUserId,
      status: 'pending',
      format: 'video',
      duration_hours: 15,
      lessons_count: 42,
      language: 'English',
      tags: ['fashion', 'design', 'tailoring', 'course', 'skills']
    },
    
    // Services
    {
      title: 'African Art Authentication Service',
      description: 'Professional authentication service for African art and artifacts. Get expert verification and certification for your pieces.',
      price: 25000,
      category: 'services',
      cover_image: 'https://images.unsplash.com/photo-1547826039-bfc35e0f1ea8?w=800',
      publisher_id: adminUserId,
      status: 'pending',
      delivery_time_days: 7,
      revisions: 1,
      language: 'English',
      tags: ['art', 'authentication', 'service', 'professional']
    },
    {
      title: 'African Business Consultation - 1 Hour',
      description: 'One-on-one business consultation with African market experts. Get advice on market entry, partnerships, and growth strategies.',
      price: 15000,
      category: 'services',
      cover_image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=800',
      publisher_id: adminUserId,
      status: 'pending',
      delivery_time_days: 1,
      revisions: 0,
      language: 'English',
      tags: ['consultation', 'business', 'expert', 'advice']
    },
    {
      title: 'Traditional African Recipe Video Production',
      description: 'Professional video production service for traditional African recipes. Perfect for content creators and businesses.',
      price: 35000,
      category: 'services',
      cover_image: 'https://images.unsplash.com/photo-1492619375914-88005aa9e8fb?w=800',
      publisher_id: adminUserId,
      status: 'pending',
      delivery_time_days: 14,
      revisions: 2,
      language: 'English',
      tags: ['video', 'production', 'cooking', 'content']
    }
  ];

  // Insert digital products
  const results = [];
  for (const product of digitalProducts) {
    try {
      const { data, error } = await supabase
        .from('digital_products')
        .insert({
          ...product,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select();
      
      if (error) {
        console.error('❌ Error inserting digital product:', product.title, error);
        results.push({ product: product.title, success: false, error });
      } else {
        console.log('✅ Inserted:', product.title);
        results.push({ product: product.title, success: true, data });
      }
    } catch (err) {
      console.error('❌ Exception inserting digital product:', product.title, err);
      results.push({ product: product.title, success: false, error: err });
    }
  }
  
  const successCount = results.filter(r => r.success).length;
  console.log(`✅ Successfully seeded ${successCount}/${digitalProducts.length} platform digital products`);
  
  return { results, total: digitalProducts.length, success: successCount };
};

// Combined seed function
export const seedAllPlatformProducts = async (adminUserId: string) => {
  console.log('🚀 Starting platform products seeding...');
  
  const marketplaceResults = await seedPlatformProducts(adminUserId);
  const digitalResults = await seedPlatformDigitalProducts(adminUserId);
  
  return {
    marketplace: marketplaceResults,
    digital: digitalResults,
    totalProducts: marketplaceResults.total + digitalResults.total,
    totalSuccess: marketplaceResults.success + digitalResults.success
  };
};

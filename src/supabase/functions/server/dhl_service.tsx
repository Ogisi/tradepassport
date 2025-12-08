/**
 * DHL API Service
 * Handles shipping rate calculations, shipment creation, and tracking
 */

const DHL_API_KEY = Deno.env.get('DHL_API_KEY') || '';
const DHL_API_SECRET = Deno.env.get('DHL_API_SECRET') || '';
const DHL_BASE_URL = 'https://api-test.dhl.com'; // Use test API for sandbox
const USE_MOCK_DATA = !DHL_API_KEY || !DHL_API_SECRET;

console.log('🚚 DHL Configuration:', {
  hasApiKey: !!DHL_API_KEY,
  hasApiSecret: !!DHL_API_SECRET,
  useMockData: USE_MOCK_DATA,
  baseUrl: DHL_BASE_URL
});

// Base64 encode credentials for Basic Auth
const getAuthHeader = () => {
  const credentials = btoa(`${DHL_API_KEY}:${DHL_API_SECRET}`);
  return `Basic ${credentials}`;
};

/**
 * Calculate shipping rates for a destination
 */
export async function getShippingRates(params: {
  fromCountryCode: string;
  fromPostalCode: string;
  toCountryCode: string;
  toPostalCode: string;
  weight: number; // in kg
  length?: number; // in cm
  width?: number; // in cm
  height?: number; // in cm
}): Promise<any> {
  try {
    console.log('🚚 DHL: Getting shipping rates for:', params);
    
    // If no API credentials, use mock data immediately
    if (USE_MOCK_DATA) {
      console.log('⚠️ DHL API credentials not configured - using mock rates');
      return getMockShippingRates(params);
    }
    
    // DHL Express Rate Quote API
    const payload = {
      customerDetails: {
        shipperDetails: {
          postalCode: params.fromPostalCode,
          cityName: 'Lagos', // Default - should come from seller
          countryCode: params.fromCountryCode
        },
        receiverDetails: {
          postalCode: params.toPostalCode,
          cityName: 'Unknown', // Will be provided in real request
          countryCode: params.toCountryCode
        }
      },
      accounts: [{
        typeCode: 'shipper',
        number: '123456789' // Would be actual DHL account number
      }],
      productCode: 'P', // Express Worldwide
      plannedShippingDateAndTime: new Date().toISOString(),
      unitOfMeasurement: 'metric',
      isCustomsDeclarable: params.fromCountryCode !== params.toCountryCode,
      monetaryAmount: [{
        typeCode: 'declaredValue',
        value: 100,
        currency: 'USD'
      }],
      packages: [{
        weight: params.weight,
        dimensions: {
          length: params.length || 30,
          width: params.width || 20,
          height: params.height || 15
        }
      }]
    };

    const response = await fetch(`${DHL_BASE_URL}/mydhlapi/rates`, {
      method: 'POST',
      headers: {
        'Authorization': getAuthHeader(),
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ DHL Rate API error:', response.status, errorText);
      console.log('⚠️ Falling back to mock shipping rates');
      // Return mock rates if API fails
      return getMockShippingRates(params);
    }

    const data = await response.json();
    console.log('✅ DHL Rates received:', data);
    
    return {
      success: true,
      rates: data.products || [],
      isMock: false
    };
  } catch (error) {
    console.error('❌ Error getting DHL rates:', error);
    console.log('⚠️ Falling back to mock shipping rates');
    // Return mock rates as fallback
    return getMockShippingRates(params);
  }
}

/**
 * Create a shipment with DHL
 */
export async function createShipment(params: {
  orderId: string;
  fromAddress: {
    name: string;
    company: string;
    street: string;
    city: string;
    postalCode: string;
    countryCode: string;
    phone: string;
    email: string;
  };
  toAddress: {
    name: string;
    company?: string;
    street: string;
    city: string;
    postalCode: string;
    countryCode: string;
    phone: string;
    email: string;
  };
  packages: Array<{
    weight: number;
    length: number;
    width: number;
    height: number;
    description: string;
    value: number;
  }>;
  serviceCode: string;
}): Promise<any> {
  try {
    console.log('DHL: Creating shipment for order:', params.orderId);
    
    // DHL Express Shipment API
    const payload = {
      plannedShippingDateAndTime: new Date().toISOString(),
      pickup: {
        isRequested: false
      },
      productCode: params.serviceCode || 'P', // P = DHL Express Worldwide
      accounts: [{
        typeCode: 'shipper',
        number: '123456789'
      }],
      customerDetails: {
        shipperDetails: {
          postalAddress: {
            postalCode: params.fromAddress.postalCode,
            cityName: params.fromAddress.city,
            countryCode: params.fromAddress.countryCode,
            addressLine1: params.fromAddress.street
          },
          contactInformation: {
            email: params.fromAddress.email,
            phone: params.fromAddress.phone,
            companyName: params.fromAddress.company || 'TradePassport Seller',
            fullName: params.fromAddress.name
          }
        },
        receiverDetails: {
          postalAddress: {
            postalCode: params.toAddress.postalCode,
            cityName: params.toAddress.city,
            countryCode: params.toAddress.countryCode,
            addressLine1: params.toAddress.street
          },
          contactInformation: {
            email: params.toAddress.email,
            phone: params.toAddress.phone,
            companyName: params.toAddress.company || '',
            fullName: params.toAddress.name
          }
        }
      },
      content: {
        packages: params.packages.map((pkg, index) => ({
          weight: pkg.weight,
          dimensions: {
            length: pkg.length,
            width: pkg.width,
            height: pkg.height
          },
          customerReferences: [{
            value: params.orderId,
            typeCode: 'CU'
          }],
          description: pkg.description
        })),
        isCustomsDeclarable: params.fromAddress.countryCode !== params.toAddress.countryCode,
        declaredValue: params.packages.reduce((sum, pkg) => sum + pkg.value, 0),
        declaredValueCurrency: 'USD',
        exportDeclaration: params.fromAddress.countryCode !== params.toAddress.countryCode ? {
          lineItems: params.packages.map((pkg, index) => ({
            number: index + 1,
            description: pkg.description,
            price: pkg.value,
            quantity: {
              value: 1,
              unitOfMeasurement: 'PCS'
            },
            commodityCodes: [{
              typeCode: 'outbound',
              value: '999999'
            }],
            exportReasonType: 'permanent',
            manufacturerCountry: params.fromAddress.countryCode,
            weight: {
              netValue: pkg.weight,
              grossValue: pkg.weight
            }
          }))
        } : undefined,
        incoterm: 'DAP',
        unitOfMeasurement: 'metric'
      },
      outputImageProperties: {
        imageOptions: [{
          typeCode: 'label',
          templateName: 'ECOM26_84_001',
          isRequested: true
        }]
      }
    };

    const response = await fetch(`${DHL_BASE_URL}/mydhlapi/shipments`, {
      method: 'POST',
      headers: {
        'Authorization': getAuthHeader(),
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('DHL Shipment API error:', response.status, errorText);
      // Return mock shipment data if API fails
      return getMockShipmentData(params.orderId);
    }

    const data = await response.json();
    console.log('DHL Shipment created:', data);
    
    return {
      success: true,
      trackingNumber: data.shipmentTrackingNumber,
      shipmentId: data.shipmentId,
      labelUrl: data.documents?.[0]?.content, // Base64 encoded label
      dispatchConfirmationNumber: data.dispatchConfirmationNumber,
      packages: data.packages
    };
  } catch (error) {
    console.error('Error creating DHL shipment:', error);
    // Return mock shipment data as fallback
    return getMockShipmentData(params.orderId);
  }
}

/**
 * Track a shipment
 */
export async function trackShipment(trackingNumber: string): Promise<any> {
  try {
    console.log('DHL: Tracking shipment:', trackingNumber);
    
    const response = await fetch(`${DHL_BASE_URL}/track/shipments?trackingNumber=${trackingNumber}`, {
      method: 'GET',
      headers: {
        'Authorization': getAuthHeader(),
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('DHL Tracking API error:', response.status, errorText);
      return getMockTrackingData(trackingNumber);
    }

    const data = await response.json();
    console.log('DHL Tracking info received:', data);
    
    return {
      success: true,
      tracking: data.shipments?.[0] || {}
    };
  } catch (error) {
    console.error('Error tracking DHL shipment:', error);
    return getMockTrackingData(trackingNumber);
  }
}

/**
 * Mock shipping rates for testing/fallback
 */
function getMockShippingRates(params: any) {
  const isInternational = params.fromCountryCode !== params.toCountryCode;
  const baseRate = isInternational ? 25.00 : 15.00;
  const weightSurcharge = Math.max(0, (params.weight - 2) * 3); // $3 per kg over 2kg
  
  return {
    success: true,
    isMock: true,
    rates: [
      {
        productName: 'DHL Express Worldwide',
        productCode: 'P',
        totalPrice: [{ 
          price: baseRate + weightSurcharge,
          currencyType: 'USD'
        }],
        deliveryCapabilities: {
          estimatedDeliveryDateAndTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString()
        },
        detailedPriceBreakdown: [{
          breakdown: [{
            name: 'Base Rate',
            price: baseRate
          }, {
            name: 'Fuel Surcharge',
            price: baseRate * 0.15
          }, {
            name: 'Weight Surcharge',
            price: weightSurcharge
          }]
        }]
      },
      {
        productName: 'DHL Express 12:00',
        productCode: 'K',
        totalPrice: [{ 
          price: (baseRate + weightSurcharge) * 1.3,
          currencyType: 'USD'
        }],
        deliveryCapabilities: {
          estimatedDeliveryDateAndTime: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString()
        }
      }
    ]
  };
}

/**
 * Mock shipment data for testing/fallback
 */
function getMockShipmentData(orderId: string) {
  const trackingNumber = `TP-DHL-${Date.now()}`;
  
  return {
    success: true,
    isMock: true,
    trackingNumber,
    shipmentId: `SHP-${Date.now()}`,
    labelUrl: 'data:application/pdf;base64,JVBERi0xLjQKJeLjz9MK...', // Mock PDF data
    dispatchConfirmationNumber: `DCN-${Date.now()}`,
    packages: [{
      trackingNumber,
      packageId: 'PKG-001'
    }]
  };
}

/**
 * Mock tracking data for testing/fallback
 */
function getMockTrackingData(trackingNumber: string) {
  const statuses = [
    { status: 'transit', timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), location: 'Lagos, Nigeria', description: 'Shipment picked up' },
    { status: 'transit', timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), location: 'Dubai Hub', description: 'In transit' },
    { status: 'transit', timestamp: new Date().toISOString(), location: 'Destination City', description: 'Out for delivery' }
  ];
  
  return {
    success: true,
    isMock: true,
    tracking: {
      trackingNumber,
      status: {
        statusCode: 'transit',
        status: 'In Transit',
        description: 'Your shipment is on the way'
      },
      events: statuses,
      estimatedDeliveryDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString()
    }
  };
}

/**
 * Helper: Convert country name to ISO code
 */
export function getCountryCode(country: string): string {
  const countryMap: Record<string, string> = {
    'nigeria': 'NG',
    'ghana': 'GH',
    'kenya': 'KE',
    'south-africa': 'ZA',
    'usa': 'US',
    'uk': 'GB',
    'canada': 'CA',
    'dubai': 'AE',
    'uae': 'AE',
    'china': 'CN',
    'turkey': 'TR',
    'germany': 'DE',
    'france': 'FR',
    'australia': 'AU',
    'japan': 'JP',
    'egypt': 'EG',
    'morocco': 'MA'
  };
  
  return countryMap[country.toLowerCase()] || 'NG';
}

/**
 * Helper: Estimate package weight based on order items
 */
export function estimatePackageWeight(items: any[]): number {
  // Simple estimation: 1kg base + 0.5kg per item
  const baseWeight = 1;
  const itemWeight = items.length * 0.5;
  return baseWeight + itemWeight;
}

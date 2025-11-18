const { getJson } = require('serpapi');
const fs = require('fs');
require('dotenv').config({ path: '.env.local' });

async function fetchGreatValueEggs() {
  try {
    const apiKey = process.env.SERPAPI_API_KEY;

    if (!apiKey) {
      throw new Error('SERPAPI_API_KEY not found in environment variables');
    }

    console.log('Fetching Great Value Large White Eggs, 12 Count from Walmart...');

    const response = await getJson({
      engine: "walmart",
      query: "Great Value Large White Eggs 12 Count",
      api_key: apiKey,
    });

    // Find the specific product
    const products = response.organic_results || [];

    if (products.length === 0) {
      throw new Error('No products found');
    }

    // Get the first matching product (most relevant)
    const product = products[0];

    const priceData = {
      title: product.title,
      price: product.primary_offer?.offer_price || product.price,
      currency: "USD",
      rating: product.rating,
      reviews: product.reviews,
      product_id: product.product_id,
      link: product.product_page_url || product.link,
      thumbnail: product.thumbnail,
      fetched_at: new Date().toISOString()
    };

    // Save to price.json
    fs.writeFileSync(
      'price.json',
      JSON.stringify(priceData, null, 2),
      'utf8'
    );

    console.log('Price data saved to price.json');
    console.log(JSON.stringify(priceData, null, 2));

  } catch (error) {
    console.error('Error fetching price:', error.message);
    process.exit(1);
  }
}

fetchGreatValueEggs();

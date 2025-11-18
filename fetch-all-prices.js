const { createClient } = require('@supabase/supabase-js');
const { getJson } = require('serpapi');
require('dotenv').config({ path: '.env.local' });

async function fetchAllPrices() {
  try {
    // Initialize Supabase client
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const serpApiKey = process.env.SERPAPI_API_KEY;

    if (!supabaseUrl || !supabaseKey) {
      throw new Error('Supabase credentials not found in environment variables');
    }

    if (!serpApiKey) {
      throw new Error('SERPAPI_API_KEY not found in environment variables');
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    console.log('Connecting to Supabase...');

    // Query the commodities-source-tb table
    const { data: products, error } = await supabase
      .from('commodities-source-tb')
      .select('id, product_desc');

    if (error) {
      throw new Error(`Supabase query error: ${error.message}`);
    }

    if (!products || products.length === 0) {
      throw new Error('No products found in the database');
    }

    console.log(`Found ${products.length} products in the database`);
    console.log('Fetching prices from Walmart via SerpAPI...\n');

    const priceResults = [];
    let successCount = 0;
    let failCount = 0;

    // Fetch price for each product
    for (let i = 0; i < products.length; i++) {
      const productId = products[i].id;
      const productDesc = products[i].product_desc;

      if (!productDesc) {
        console.log(`Skipping product ${i + 1}: No product description`);
        continue;
      }

      console.log(`[${i + 1}/${products.length}] Fetching: ${productDesc}`);

      try {
        const response = await getJson({
          engine: "walmart",
          query: productDesc,
          api_key: serpApiKey,
        });

        const organicResults = response.organic_results || [];

        if (organicResults.length > 0) {
          const product = organicResults[0]; // Get the first (most relevant) result
          const price = product.primary_offer?.offer_price || product.price;

          // Insert into commodities-inflation-tb
          const { error: insertError } = await supabase
            .from('commodities-inflation-tb')
            .insert({
              product_id: productId,
              price: price
            });

          if (insertError) {
            console.error(`  ✗ Error inserting to database: ${insertError.message}`);
            failCount++;
          } else {
            console.log(`  ✓ Found: ${product.title} - $${price} - Inserted to DB`);
            successCount++;
          }
        } else {
          console.log(`  ✗ No results found for: ${productDesc}`);
          failCount++;
        }

        // Add a small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 500));

      } catch (err) {
        console.error(`  ✗ Error fetching ${productDesc}: ${err.message}`);
        failCount++;
      }
    }

    console.log(`\n✓ Price data processing complete`);
    console.log(`Total products processed: ${products.length}`);
    console.log(`Successfully inserted to database: ${successCount}`);
    console.log(`Failed: ${failCount}`);

  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

fetchAllPrices();

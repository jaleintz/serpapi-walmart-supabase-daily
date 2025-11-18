import { NextResponse } from 'next/server';
import { getJson } from 'serpapi';

export async function GET() {
  try {
    const apiKey = process.env.SERPAPI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: 'SerpAPI key not configured' },
        { status: 500 }
      );
    }

    // Search for eggs at Walmart using SerpAPI's Walmart search
    const response = await getJson({
      engine: "walmart",
      query: "eggs",
      api_key: apiKey,
    });

    // Extract organic results (product listings)
    const products = response.organic_results || [];

    // Filter and format the results
    const eggProducts = products.map((product: any) => ({
      title: product.title,
      price: product.primary_offer?.offer_price || product.price || 'N/A',
      rating: product.rating,
      reviews: product.reviews,
      thumbnail: product.thumbnail,
      link: product.product_page_url || product.link,
    }));

    return NextResponse.json({
      success: true,
      products: eggProducts,
      total: eggProducts.length,
    });
  } catch (error: any) {
    console.error('Error fetching Walmart eggs:', error);
    return NextResponse.json(
      { error: 'Failed to fetch egg prices', details: error.message },
      { status: 500 }
    );
  }
}

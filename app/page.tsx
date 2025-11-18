'use client';

import { useState } from 'react';

interface EggProduct {
  title: string;
  price: string | number;
  rating?: number;
  reviews?: number;
  thumbnail?: string;
  link?: string;
}

interface ApiResponse {
  success: boolean;
  products: EggProduct[];
  total: number;
  error?: string;
}

export default function Home() {
  const [products, setProducts] = useState<EggProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchEggPrices = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/walmart-eggs');
      const data: ApiResponse = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch egg prices');
      }

      setProducts(data.products);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen p-8 bg-gray-50">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-2 text-gray-800">
          Walmart Egg Prices
        </h1>
        <p className="text-center text-gray-600 mb-8">
          Get the latest egg prices from Walmart using SerpAPI
        </p>

        <div className="flex justify-center mb-8">
          <button
            onClick={fetchEggPrices}
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-3 px-8 rounded-lg transition-colors"
          >
            {loading ? 'Loading...' : 'Get Egg Prices'}
          </button>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            <strong>Error:</strong> {error}
          </div>
        )}

        {products.length > 0 && (
          <div>
            <h2 className="text-2xl font-semibold mb-4 text-gray-800">
              Found {products.length} egg products
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product, index) => (
                <div
                  key={index}
                  className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow"
                >
                  {product.thumbnail && (
                    <img
                      src={product.thumbnail}
                      alt={product.title}
                      className="w-full h-48 object-cover"
                    />
                  )}
                  <div className="p-4">
                    <h3 className="font-semibold text-lg mb-2 text-gray-800 line-clamp-2">
                      {product.title}
                    </h3>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-2xl font-bold text-green-600">
                        {typeof product.price === 'number'
                          ? `$${product.price.toFixed(2)}`
                          : product.price}
                      </span>
                      {product.rating && (
                        <div className="flex items-center">
                          <span className="text-yellow-500 mr-1">★</span>
                          <span className="text-sm text-gray-600">
                            {product.rating}
                            {product.reviews && ` (${product.reviews})`}
                          </span>
                        </div>
                      )}
                    </div>
                    {product.link && (
                      <a
                        href={product.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline text-sm"
                      >
                        View on Walmart →
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {!loading && products.length === 0 && !error && (
          <div className="text-center text-gray-500 mt-8">
            Click the button above to fetch egg prices from Walmart
          </div>
        )}
      </div>
    </main>
  );
}

# To run price update that pulls from SerpAPI and writes to Supabase
node fetch-all-prices.js


# Walmart Price Tracker with SerpAPI

A Next.js application that fetches product prices from Walmart using SerpAPI and stores them in a Supabase database. Includes automated daily price tracking via cron job on Raspberry Pi.

## Features

- Fetch real-time prices from Walmart using SerpAPI
- Store product information in Supabase database
- Automated daily price tracking
- Web interface to trigger manual price fetches
- Logging and error handling

## Project Structure

```
serpapi-test-01/
├── app/
│   ├── api/
│   │   └── walmart-eggs/
│   │       └── route.ts          # API endpoint for fetching egg prices
│   ├── page.tsx                   # Main web interface
│   ├── layout.tsx                 # Root layout
│   └── globals.css                # Global styles
├── fetch-all-prices.js            # Script to fetch prices for all products
├── fetch-price.js                 # Script to fetch single product price
├── run-price-fetch.sh             # Cron wrapper script for automation
├── .env.local                     # Environment variables (API keys, DB credentials)
├── package.json
└── RASPBERRY_PI_SETUP.md         # Detailed Raspberry Pi setup guide
```

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- SerpAPI account and API key
- Supabase account and database

## Database Schema

### Table: `commodities-source-tb`
Stores the product descriptions to track:
- `id` - Primary key
- `product_desc` - Product description/search query

### Table: `commodities-inflation-tb`
Stores the fetched prices:
- `product_id` - Foreign key to commodities-source-tb
- `price` - Current price
- `created_at` - Timestamp (auto-generated)

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd serpapi-test-01
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env.local` file with your credentials:
```env
SERPAPI_API_KEY=your_serpapi_key_here
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Usage

### Web Interface

Start the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and click "Get Egg Prices" to fetch current prices.

### Fetch All Prices (Command Line)

Fetch prices for all products in the database:
```bash
node fetch-all-prices.js
```

This will:
1. Query all products from `commodities-source-tb`
2. Search Walmart for each product via SerpAPI
3. Insert the prices into `commodities-inflation-tb`
4. Display progress in the console

### Fetch Single Product Price

Fetch price for a specific product:
```bash
node fetch-price.js
```

This saves the result to `price.json`.

## Automated Daily Price Tracking

### On Raspberry Pi

See [RASPBERRY_PI_SETUP.md](RASPBERRY_PI_SETUP.md) for detailed instructions.

**Quick Setup:**

1. Transfer project to Raspberry Pi
2. Install dependencies: `npm install`
3. Make script executable: `chmod +x run-price-fetch.sh`
4. Set up cron job:
```bash
crontab -e
# Add this line:
0 6 * * * /home/pi/serpapi-test-01/run-price-fetch.sh
```

### Logs

Logs are stored in the `logs/` directory with daily filenames:
```
logs/price-fetch-2025-11-17.log
```

View logs:
```bash
tail -f logs/price-fetch-$(date +%Y-%m-%d).log
```

## Scripts

- `npm run dev` - Start Next.js development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `node fetch-all-prices.js` - Fetch and store all product prices
- `node fetch-price.js` - Fetch single product price
- `./run-price-fetch.sh` - Cron wrapper script (creates logs)

## API Endpoints

### GET `/api/walmart-eggs`

Fetches egg prices from Walmart.

**Response:**
```json
{
  "success": true,
  "products": [
    {
      "title": "Great Value Large White Eggs, 12 Count",
      "price": 1.97,
      "rating": 4.2,
      "reviews": 29243,
      "thumbnail": "...",
      "link": "..."
    }
  ],
  "total": 1
}
```

## Technologies Used

- **Next.js 15** - React framework
- **React 19** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **SerpAPI** - Walmart search API
- **Supabase** - Database and backend
- **Cron** - Task scheduling on Raspberry Pi

## Environment Variables

| Variable | Description |
|----------|-------------|
| `SERPAPI_API_KEY` | Your SerpAPI key |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key |

## Troubleshooting

### Build errors with Tailwind CSS
If you encounter PostCSS errors, ensure you're using Tailwind CSS v3:
```bash
npm install -D tailwindcss@^3.4.0
```

### SerpAPI rate limits
The script includes a 500ms delay between requests. Adjust in `fetch-all-prices.js` if needed.

### Cron not running
- Verify cron service: `sudo service cron status`
- Check cron logs: `grep CRON /var/log/syslog`
- Ensure script paths are absolute

### Database connection errors
- Verify Supabase credentials in `.env.local`
- Check network connectivity
- Ensure database tables exist

## License

MIT

## Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.

## Support

For issues and questions, please open an issue on GitHub.

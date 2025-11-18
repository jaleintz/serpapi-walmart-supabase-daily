#!/bin/bash

# Cron wrapper script for fetching prices
# This script should be called by cron to run the price fetcher

# Set the directory where the script is located
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

# Change to the script directory
cd "$SCRIPT_DIR"

# Create logs directory if it doesn't exist
mkdir -p "$SCRIPT_DIR/logs"

# Set log file with timestamp
LOG_FILE="$SCRIPT_DIR/logs/price-fetch-$(date +\%Y-\%m-\%d).log"

# Log start time
echo "================================" >> "$LOG_FILE"
echo "Starting price fetch at $(date)" >> "$LOG_FILE"
echo "================================" >> "$LOG_FILE"

# Run the Node.js script and capture output
/usr/bin/node "$SCRIPT_DIR/fetch-all-prices.js" >> "$LOG_FILE" 2>&1

# Log completion
echo "Completed at $(date)" >> "$LOG_FILE"
echo "" >> "$LOG_FILE"

# Keep only last 30 days of logs
find "$SCRIPT_DIR/logs" -name "price-fetch-*.log" -mtime +30 -delete

# Raspberry Pi Cron Setup Instructions

This guide will help you set up the automated price fetching script to run daily at 6:00 AM on your Raspberry Pi.

## Prerequisites

1. Node.js installed on your Raspberry Pi
2. This project copied to your Raspberry Pi
3. All dependencies installed (`npm install`)

## Step 1: Transfer Files to Raspberry Pi

Transfer this entire project folder to your Raspberry Pi. You can use one of these methods:

### Option A: Using SCP (from your Windows machine)
```bash
scp -r "c:\Users\JohnA\Documents\projects\serpapi-test-01" pi@raspberrypi.local:/home/pi/
```

### Option B: Using Git
```bash
# On Raspberry Pi
cd /home/pi
git clone <your-repository-url>
cd serpapi-test-01
```

### Option C: USB Drive
Copy the folder to a USB drive, then copy from USB to Pi.

## Step 2: Install Dependencies on Raspberry Pi

SSH into your Raspberry Pi and run:

```bash
cd /home/pi/serpapi-test-01
npm install
```

## Step 3: Test the Script

Before setting up cron, verify the script works:

```bash
cd /home/pi/serpapi-test-01
node fetch-all-prices.js
```

You should see output showing prices being fetched and inserted into the database.

## Step 4: Make the Shell Script Executable

```bash
chmod +x /home/pi/serpapi-test-01/run-price-fetch.sh
```

## Step 5: Test the Shell Script

```bash
/home/pi/serpapi-test-01/run-price-fetch.sh
```

Check the logs to verify it worked:

```bash
cat /home/pi/serpapi-test-01/logs/price-fetch-$(date +%Y-%m-%d).log
```

## Step 6: Set Up Cron Job

Edit your crontab:

```bash
crontab -e
```

If this is your first time, it will ask you to choose an editor. Select nano (option 1) for simplicity.

Add this line at the bottom of the file:

```bash
0 6 * * * /home/pi/serpapi-test-01/run-price-fetch.sh
```

This means: "At minute 0 of hour 6 (6:00 AM), every day, every month, every day of the week"

### Cron Schedule Format
```
* * * * * command
│ │ │ │ │
│ │ │ │ └─── Day of week (0-7, Sunday = 0 or 7)
│ │ │ └───── Month (1-12)
│ │ └─────── Day of month (1-31)
│ └───────── Hour (0-23)
└─────────── Minute (0-59)
```

### Other Useful Schedules

Run every day at 6:00 AM:
```bash
0 6 * * * /home/pi/serpapi-test-01/run-price-fetch.sh
```

Run every day at 6:00 AM and 6:00 PM:
```bash
0 6,18 * * * /home/pi/serpapi-test-01/run-price-fetch.sh
```

Run every hour:
```bash
0 * * * * /home/pi/serpapi-test-01/run-price-fetch.sh
```

Run every 30 minutes:
```bash
*/30 * * * * /home/pi/serpapi-test-01/run-price-fetch.sh
```

## Step 7: Save and Exit

- Press `Ctrl + O` to save
- Press `Enter` to confirm
- Press `Ctrl + X` to exit

## Step 8: Verify Cron Job is Set

List your cron jobs:

```bash
crontab -l
```

You should see your entry.

## Step 9: Monitor Logs

Logs are stored in the `logs` directory with daily filenames. To view today's log:

```bash
tail -f /home/pi/serpapi-test-01/logs/price-fetch-$(date +%Y-%m-%d).log
```

Or to view all recent logs:

```bash
ls -lh /home/pi/serpapi-test-01/logs/
```

## Troubleshooting

### Check if cron service is running
```bash
sudo service cron status
```

### Check cron logs for errors
```bash
grep CRON /var/log/syslog | tail -20
```

### Test with a temporary frequent schedule
To test if cron is working, temporarily change the schedule to run every minute:

```bash
crontab -e
# Change to: * * * * * /home/pi/serpapi-test-01/run-price-fetch.sh
```

Wait a minute, then check the logs. Once verified, change it back to `0 6 * * *`.

### Common Issues

**Issue: Script doesn't run**
- Verify the script path is absolute (not relative)
- Verify the script is executable: `chmod +x run-price-fetch.sh`
- Check if Node.js path is correct: `which node` (update in shell script if needed)

**Issue: Script runs but fails**
- Check the log files in the `logs` directory
- Verify `.env.local` file exists and has correct credentials
- Ensure all npm dependencies are installed

**Issue: No logs are created**
- Check write permissions: `ls -la /home/pi/serpapi-test-01/`
- Manually create logs directory: `mkdir -p /home/pi/serpapi-test-01/logs`

## Stopping the Cron Job

To disable the scheduled task:

```bash
crontab -e
```

Comment out the line by adding `#` at the beginning:

```bash
# 0 6 * * * /home/pi/serpapi-test-01/run-price-fetch.sh
```

Or remove the line entirely.

## Log Maintenance

The shell script automatically deletes logs older than 30 days. You can adjust this in [run-price-fetch.sh](run-price-fetch.sh) by changing the `-mtime +30` value.

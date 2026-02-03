# Family Travel Tracker - Complete Setup Guide

## What You're Building
A full-stack travel tracking application with:
- Cloudflare Workers (serverless backend)
- D1 Database (SQLite database)
- FlightAware API integration
- Beautiful cream-themed UI

---

## Step 1: Upload to GitHub

1. **Create new repository** on GitHub
   - Go to https://github.com/new
   - Repository name: `travel-tracker` (or whatever you want)
   - **Make it Private** (recommended for personal use)
   - **DO NOT** check any boxes (no README, no .gitignore, no license)
   - Click "Create repository"

2. **Upload your code**

Extract the zip file, then in your terminal:

```bash
cd travel-tracker-workers

# Initialize git
git init
git add .
git commit -m "Initial commit"

# Connect to GitHub (replace with YOUR repository URL)
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/travel-tracker.git
git push -u origin main
```

---

## Step 2: Set Up Cloudflare Account

1. **Create Cloudflare account** (if you don't have one)
   - Go to https://dash.cloudflare.com/sign-up
   - Sign up (it's free!)

2. **Install Wrangler CLI** on your computer

```bash
npm install -g wrangler
```

3. **Login to Cloudflare**

```bash
wrangler login
```

This will open your browser - authorize the connection.

---

## Step 3: Create D1 Database

This is the most important step!

```bash
cd travel-tracker-workers

# Create the D1 database
wrangler d1 create travel-tracker-db
```

You'll see output like this:
```
✅ Successfully created DB 'travel-tracker-db'

[[d1_databases]]
binding = "DB"
database_name = "travel-tracker-db"
database_id = "xxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx"  ← COPY THIS ID!
```

**IMPORTANT:** Copy the `database_id` value!

---

## Step 4: Update wrangler.toml

1. Open `wrangler.toml` in a text editor

2. Find this line:
```toml
database_id = "REPLACE_WITH_YOUR_DATABASE_ID"
```

3. Replace it with YOUR database ID from Step 3:
```toml
database_id = "xxxxx-xxxx-xxxx-xxxx-xxxxxxxxxx"
```

4. Save the file

---

## Step 5: Initialize Database Schema

Run this command to create all the tables:

```bash
wrangler d1 execute travel-tracker-db --local --file=./schema/schema.sql
wrangler d1 execute travel-tracker-db --remote --file=./schema/schema.sql
```

This creates your travelers, bookings, and flights tables!

---

## Step 6: Test Locally (Optional but Recommended)

```bash
npm install
wrangler dev
```

Open http://localhost:8787 in your browser and test it out!

Press `Ctrl+C` to stop when done testing.

---

## Step 7: Deploy to Production

```bash
wrangler deploy
```

You'll get a URL like: `https://travel-tracker.YOUR_SUBDOMAIN.workers.dev`

**That's your live site!** 🎉

---

## Step 8: First Time Setup

1. Visit your site URL
2. Go to `/admin.html`
3. Login with password: `jamisonct9`
4. Add your family members as travelers
5. Go back to home and create your first booking!

---

## Common Commands

### Deploy updates
```bash
git add .
git commit -m "Updated feature"
git push
wrangler deploy
```

### View logs
```bash
wrangler tail
```

### Access database directly
```bash
wrangler d1 execute travel-tracker-db --remote --command "SELECT * FROM travelers"
```

### Reset database (WARNING: Deletes all data!)
```bash
wrangler d1 execute travel-tracker-db --remote --file=./schema/schema.sql
```

---

## Troubleshooting

### "Database not found"
- Make sure you ran Step 3 and Step 4 correctly
- Check that `database_id` in wrangler.toml matches your actual database ID

### "Module not found"
```bash
rm -rf node_modules package-lock.json
npm install
```

### "Unauthorized"
```bash
wrangler login
```

### Site shows errors
- Check browser console (F12)
- Check Wrangler logs: `wrangler tail`
- Make sure database schema was initialized (Step 5)

---

## Custom Domain (Optional)

1. In Cloudflare Dashboard → Workers & Pages
2. Click your `travel-tracker` worker
3. Settings → Triggers → Add Custom Domain
4. Enter your domain
5. Follow DNS instructions

---

## Environment Variables

No environment variables needed! FlightAware API key is in the code.

If the API key expires:
1. Edit `src/index.js`
2. Find `FLIGHTAWARE_API_KEY`
3. Replace with new key
4. Run `wrangler deploy`

---

## Backup Strategy

Your data is in D1 database. To backup:

```bash
# Export to CSV (from the app)
# Click "Export CSV" button on Bookings page

# Or export database directly
wrangler d1 export travel-tracker-db --remote --output=backup.sql
```

To restore:
```bash
wrangler d1 execute travel-tracker-db --remote --file=backup.sql
```

---

## Costs

**Everything is FREE** on Cloudflare's free tier:
- Workers: 100,000 requests/day
- D1: 5GB storage, 5 million reads/day
- FlightAware: Free tier (check their limits)

You'll only pay if you exceed free tier limits (unlikely for personal use).

---

## Support

- Cloudflare Docs: https://developers.cloudflare.com/workers/
- D1 Docs: https://developers.cloudflare.com/d1/
- FlightAware API: https://www.flightaware.com/aeroapi/

---

## Quick Reference

**Admin Password:** `jamisonct9`

**Deploy:**
```bash
wrangler deploy
```

**View Site:**
```bash
wrangler tail
```

**Database Query:**
```bash
wrangler d1 execute travel-tracker-db --remote --command "SELECT * FROM bookings"
```

That's it! You're all set! 🚀✈️

# Quick Start: Deploy to Vercel

This is a streamlined guide to deploy your Legal Workspace to Vercel in under 10 minutes.

## Prerequisites (5 min)

1. **Get API Keys**
   - Claude: https://console.anthropic.com/settings/keys ($5 minimum)
   - Exa: https://dashboard.exa.ai/api-keys (Free tier available)

2. **Create Accounts**
   - Vercel: https://vercel.com/signup (Free)
   - Database: Choose one:
     - Vercel Postgres (Easiest)
     - Neon https://neon.tech (Free tier)
     - Supabase https://supabase.com (Free tier)

## Deploy in 3 Steps

### Step 1: Push to GitHub (2 min)

```bash
# Initialize git (if not done)
git init
git add .
git commit -m "Initial commit"

# Create GitHub repo and push
gh repo create legal-workspace --public --source=. --remote=origin --push
# OR manually: create repo on GitHub, then:
git remote add origin https://github.com/YOUR_USERNAME/legal-workspace.git
git branch -M main
git push -u origin main
```

### Step 2: Deploy to Vercel (3 min)

1. Go to https://vercel.com/new
2. Import your GitHub repository
3. **Add Environment Variables**:
   ```
   DATABASE_URL=your_postgresql_connection_string
   ANTHROPIC_API_KEY=your_claude_api_key
   ANTHROPIC_MODEL=claude-sonnet-4-5-20250929
   EXA_API_KEY=your_exa_api_key
   USE_MOCK_APIS=false
   NEXT_PUBLIC_APP_URL=https://your-app.vercel.app
   ```
4. Click **Deploy**

### Step 3: Set Up Database (2 min)

Once deployed, run these commands locally:

```bash
# Set your production DATABASE_URL temporarily
export DATABASE_URL="your_postgresql_connection_string"

# Push database schema
npx prisma db push

# Optional: Add sample data
npm run seed
```

## ✅ Done!

Visit `https://your-app.vercel.app` and start using your Legal Workspace!

## Verify Deployment

Test these features:
- ✅ Create a case
- ✅ Upload a PDF document
- ✅ Chat with documents (uses Claude AI)
- ✅ Search SEC filings (uses Exa API)
- ✅ Generate summaries and drafts

## Need More Details?

- Full guide: [DEPLOYMENT.md](./DEPLOYMENT.md)
- Checklist: [PRODUCTION-CHECKLIST.md](./PRODUCTION-CHECKLIST.md)

## Common Issues

**Build fails with "Prisma error"**
- Make sure `DATABASE_URL` is set in Vercel environment variables

**"API key not found" errors**
- Verify all API keys are set correctly
- Redeploy after adding environment variables

**Database connection fails**
- Ensure your DATABASE_URL includes `?sslmode=require` for PostgreSQL
- Check database is accessible from Vercel

## Support

- Vercel: https://vercel.com/support
- Issues: Open an issue on GitHub

---

**🚀 Happy Deploying!**

# Deployment Guide - Legal Workspace

This guide will help you deploy your Legal Workspace application to Vercel with proper security and production configurations.

## Prerequisites

1. A [Vercel account](https://vercel.com/signup)
2. [Vercel CLI](https://vercel.com/cli) installed (optional, but recommended)
3. API Keys:
   - Anthropic Claude API key ([Get it here](https://console.anthropic.com/settings/keys))
   - Exa API key ([Get it here](https://dashboard.exa.ai/api-keys))
4. A PostgreSQL database (recommended providers below)

## Step 1: Set Up Production Database

### Option A: Vercel Postgres (Recommended)
1. Go to your Vercel dashboard
2. Navigate to Storage → Create Database → Postgres
3. Copy the `DATABASE_URL` connection string

### Option B: Neon (Free tier available)
1. Sign up at [neon.tech](https://neon.tech)
2. Create a new project
3. Copy the connection string

### Option C: Supabase (Free tier available)
1. Sign up at [supabase.com](https://supabase.com)
2. Create a new project
3. Go to Settings → Database
4. Copy the connection string (use the "Connection pooling" URL for better performance)

## Step 2: Deploy to Vercel

### Method 1: Deploy via Vercel Dashboard (Easiest)

1. **Push your code to GitHub/GitLab/Bitbucket**
   ```bash
   git add .
   git commit -m "Ready for deployment"
   git push origin main
   ```

2. **Import to Vercel**
   - Go to [vercel.com/new](https://vercel.com/new)
   - Import your repository
   - Vercel will auto-detect Next.js

3. **Configure Environment Variables**
   - In the deployment settings, add these environment variables:
   
   ```
   DATABASE_URL=your_postgresql_connection_string
   ANTHROPIC_API_KEY=your_claude_api_key
   ANTHROPIC_MODEL=claude-sonnet-4-5-20250929
   EXA_API_KEY=your_exa_api_key
   USE_MOCK_APIS=false
   NEXT_PUBLIC_APP_URL=https://your-app-name.vercel.app
   ```

4. **Deploy**
   - Click "Deploy"
   - Wait for the build to complete

### Method 2: Deploy via Vercel CLI

1. **Install Vercel CLI** (if not already installed)
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel**
   ```bash
   vercel login
   ```

3. **Deploy**
   ```bash
   vercel
   ```

4. **Add Environment Variables**
   ```bash
   vercel env add DATABASE_URL
   vercel env add ANTHROPIC_API_KEY
   vercel env add ANTHROPIC_MODEL
   vercel env add EXA_API_KEY
   vercel env add USE_MOCK_APIS
   vercel env add NEXT_PUBLIC_APP_URL
   ```

5. **Deploy to Production**
   ```bash
   vercel --prod
   ```

## Step 3: Set Up Database

After deployment, you need to initialize your database:

1. **Generate Prisma Client**
   ```bash
   npx prisma generate
   ```

2. **Push Database Schema**
   ```bash
   npx prisma db push
   ```

3. **Seed Database (Optional)**
   ```bash
   npm run seed
   ```

**Note:** You can run these commands locally with your production `DATABASE_URL`, or set up a GitHub Action to run them automatically.

## Step 4: Verify Deployment

1. Visit your deployed URL: `https://your-app-name.vercel.app`
2. Test key features:
   - Create a new case
   - Upload a document
   - Try document chat
   - Search SEC filings
   - Generate summaries and drafts

## Security Best Practices

### ✅ Environment Variables
- ✅ Never commit `.env` file to Git (already in `.gitignore`)
- ✅ Use Vercel's environment variables dashboard
- ✅ Rotate API keys regularly
- ✅ Use different API keys for development and production

### ✅ Database Security
- ✅ Use SSL connections (`?sslmode=require` in connection string)
- ✅ Use connection pooling for better performance
- ✅ Set up regular backups
- ✅ Restrict database access to Vercel's IP ranges (if possible)

### ✅ Application Security
- ✅ Security headers configured in `vercel.json`
- ✅ API routes are server-side only (not exposed to client)
- ✅ Input validation on all forms
- ✅ File upload size limits enforced

## Monitoring & Maintenance

### Vercel Analytics
Enable Vercel Analytics in your dashboard for:
- Real-time performance metrics
- Error tracking
- Usage statistics

### Database Monitoring
- Monitor connection pool usage
- Set up query performance tracking
- Enable slow query logs

### API Usage Monitoring
- Track Claude API usage in [Anthropic Console](https://console.anthropic.com)
- Monitor Exa API usage in [Exa Dashboard](https://dashboard.exa.ai)
- Set up billing alerts

## Troubleshooting

### Build Failures

**Error: Prisma Client not generated**
```bash
# Add to vercel.json buildCommand:
"buildCommand": "prisma generate && next build"
```

**Error: Database connection failed**
- Verify `DATABASE_URL` is correctly set
- Check if SSL is required (add `?sslmode=require`)
- Ensure database is accessible from Vercel

### Runtime Errors

**Error: API keys not found**
- Verify environment variables in Vercel dashboard
- Redeploy after adding variables

**Error: 429 Too Many Requests**
- Check API rate limits
- Implement request throttling
- Consider upgrading API plan

## Updating Your Deployment

### For code changes:
```bash
git add .
git commit -m "Your changes"
git push origin main
```
Vercel will automatically redeploy.

### For environment variable changes:
1. Update in Vercel dashboard
2. Redeploy (or wait for next commit)

## Cost Optimization

### Free Tier Limits
- **Vercel**: Generous free tier for hobby projects
- **Neon/Supabase**: Free PostgreSQL database
- **Claude API**: Pay per use, ~$5 minimum
- **Exa API**: Free tier available

### Tips to Reduce Costs
1. Implement response caching
2. Set token limits on Claude API calls
3. Use database connection pooling
4. Monitor and set usage alerts

## Support

- **Vercel Issues**: [vercel.com/support](https://vercel.com/support)
- **Anthropic Support**: [support.anthropic.com](https://support.anthropic.com)
- **Exa Support**: [support@exa.ai](mailto:support@exa.ai)

## Next Steps

After successful deployment:

1. **Set up custom domain** (optional)
   - Add domain in Vercel dashboard
   - Update DNS records
   - SSL certificate auto-generated

2. **Enable preview deployments**
   - Create feature branches
   - Get preview URLs for testing

3. **Set up CI/CD**
   - Configure GitHub Actions
   - Add automated tests
   - Enable automatic deployments

---

**🎉 Congratulations!** Your Legal Workspace is now live and secure!

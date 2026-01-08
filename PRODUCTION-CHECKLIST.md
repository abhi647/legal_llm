# Production Deployment Checklist

Use this checklist to ensure your Legal Workspace application is production-ready.

## ✅ Pre-Deployment

### Environment Setup
- [ ] API keys obtained:
  - [ ] Anthropic Claude API key
  - [ ] Exa API key
- [ ] PostgreSQL database provisioned (Vercel Postgres, Neon, or Supabase)
- [ ] `.env` file is in `.gitignore` (verified)
- [ ] `.env.example` updated with all required variables

### Code Preparation
- [ ] All changes committed to Git
- [ ] No sensitive data in code
- [ ] Database schema is up to date
- [ ] Build runs successfully locally: `npm run build`
- [ ] Tests pass: `npm test`

### Security Review
- [ ] API keys are NOT hardcoded in source code
- [ ] `.env` file is NOT committed to repository
- [ ] Security headers configured in `vercel.json`
- [ ] CORS policies reviewed
- [ ] Input validation implemented on all forms

## ✅ Vercel Deployment

### Initial Setup
- [ ] Repository pushed to GitHub/GitLab/Bitbucket
- [ ] Vercel account created
- [ ] Project imported to Vercel

### Environment Variables
Configure these in Vercel Dashboard → Settings → Environment Variables:

- [ ] `DATABASE_URL` = Your PostgreSQL connection string
- [ ] `ANTHROPIC_API_KEY` = Your Claude API key
- [ ] `ANTHROPIC_MODEL` = claude-sonnet-4-5-20250929
- [ ] `EXA_API_KEY` = Your Exa API key  
- [ ] `USE_MOCK_APIS` = false
- [ ] `NEXT_PUBLIC_APP_URL` = https://your-app.vercel.app

### Build Configuration
- [ ] Build command: `prisma generate && next build` (auto-configured)
- [ ] Output directory: `.next` (auto-configured)
- [ ] Install command: `npm install` (auto-configured)

### Deployment
- [ ] Click "Deploy" in Vercel dashboard
- [ ] Wait for build to complete
- [ ] Check deployment logs for errors

## ✅ Post-Deployment

### Database Setup
Run these commands with your production DATABASE_URL:

```bash
# Generate Prisma Client
npx prisma generate

# Push schema to database
npx prisma db push

# Optional: Seed with sample data
npm run seed
```

### Functionality Testing
- [ ] Application loads successfully
- [ ] Can create a new case
- [ ] Can upload a document (PDF)
- [ ] PDF text extraction works
- [ ] Document chat responds (real Claude API)
- [ ] SEC Research search works (real Exa API)
- [ ] Can analyze SEC filings with AI
- [ ] Can generate case summaries
- [ ] Can generate legal drafts
- [ ] Q&A tab works correctly
- [ ] All navigation works

### Performance Testing
- [ ] Page load times acceptable (<3s)
- [ ] API response times reasonable
- [ ] No console errors in browser
- [ ] Mobile responsiveness works
- [ ] Dark/light mode works

### Security Testing
- [ ] HTTPS is enforced
- [ ] Security headers present (check DevTools → Network)
- [ ] No API keys visible in Network tab
- [ ] CORS only allows your domain
- [ ] File uploads have size limits

## ✅ Monitoring Setup

### Vercel Analytics
- [ ] Enable Vercel Analytics in dashboard
- [ ] Review real-time metrics
- [ ] Set up error tracking

### API Usage Monitoring
- [ ] Monitor Claude API usage in Anthropic Console
- [ ] Set up billing alerts for Claude API
- [ ] Monitor Exa API usage in Exa Dashboard
- [ ] Set up budget alerts

### Database Monitoring
- [ ] Check connection pool usage
- [ ] Monitor query performance
- [ ] Set up automated backups
- [ ] Configure slow query alerts

## ✅ Optional Enhancements

### Custom Domain
- [ ] Add custom domain in Vercel
- [ ] Update DNS records
- [ ] Verify SSL certificate
- [ ] Update `NEXT_PUBLIC_APP_URL`

### CI/CD Pipeline
- [ ] Set up GitHub Actions
- [ ] Configure automated tests
- [ ] Enable preview deployments
- [ ] Set up staging environment

### Advanced Features
- [ ] Enable edge caching
- [ ] Configure CDN for static assets
- [ ] Implement rate limiting
- [ ] Add request logging
- [ ] Set up Sentry for error tracking

## 🚨 Troubleshooting

### Build Fails
1. Check Vercel build logs
2. Verify all environment variables are set
3. Try building locally: `npm run build`
4. Check Prisma schema compatibility

### Database Connection Errors
1. Verify `DATABASE_URL` format
2. Ensure SSL is enabled (`?sslmode=require`)
3. Check database is accessible from Vercel
4. Test connection string locally

### API Errors
1. Verify API keys are correctly set
2. Check API key permissions
3. Monitor API rate limits
4. Review application logs

### Runtime Errors
1. Check Vercel function logs
2. Verify environment variables
3. Test API endpoints individually
4. Check database connection pool

## 📊 Success Metrics

After deployment, monitor these metrics:

- **Uptime**: Target 99.9%
- **Response Time**: <2s average
- **Error Rate**: <0.1%
- **API Costs**: Within budget
- **User Satisfaction**: Collect feedback

## 🎯 Next Steps

1. **Week 1**: Monitor closely, fix any issues
2. **Week 2**: Gather user feedback
3. **Month 1**: Review analytics, optimize performance
4. **Ongoing**: Regular updates and security patches

---

**Need Help?**
- [Vercel Documentation](https://vercel.com/docs)
- [Deployment Guide](./DEPLOYMENT.md)
- [Contact Support](https://vercel.com/support)

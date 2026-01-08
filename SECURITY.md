# Security Best Practices

This document outlines the security measures implemented in the Legal Workspace application.

## 🔐 API Key Security

### Environment Variables
✅ **API keys are stored in environment variables**, not in code
- Claude API key: `ANTHROPIC_API_KEY`
- Exa API key: `EXA_API_KEY`

### Protection Mechanisms
✅ `.env` file is in `.gitignore` - never committed to version control
✅ `.env.example` provided without actual keys for reference
✅ Vercel encrypts environment variables at rest and in transit
✅ Environment variables are only accessible on the server-side

### Access Control
- ❌ Client-side JavaScript **cannot access** API keys
- ✅ All API calls go through Next.js API routes (server-side only)
- ✅ API keys are never exposed in HTTP responses or browser

## 🛡️ Application Security

### HTTP Security Headers
Configured in `vercel.json`:
- `X-Content-Type-Options: nosniff` - Prevents MIME type sniffing
- `X-Frame-Options: DENY` - Prevents clickjacking
- `X-XSS-Protection: 1; mode=block` - XSS protection
- `Referrer-Policy: strict-origin-when-cross-origin` - Controls referrer information

### Input Validation
- ✅ File upload size limits enforced
- ✅ File type validation (PDF only)
- ✅ Text input sanitization
- ✅ SQL injection prevention via Prisma ORM

### Database Security
- ✅ SSL/TLS encryption for database connections
- ✅ Parameterized queries (Prisma prevents SQL injection)
- ✅ Connection pooling for efficient resource usage
- ✅ Credentials stored in environment variables only

### Authentication & Authorization
**Current Implementation:**
- No authentication system implemented yet
- Application is open to anyone with the URL

**Recommendations for Production:**
1. Implement user authentication (NextAuth.js)
2. Add role-based access control
3. Implement API rate limiting
4. Add audit logging

## 🔍 Monitoring & Auditing

### API Usage Tracking
- Monitor Claude API usage: https://console.anthropic.com
- Monitor Exa API usage: https://dashboard.exa.ai
- Set up billing alerts to prevent unexpected costs

### Error Tracking
- Use Vercel error tracking
- Consider implementing Sentry for detailed error logs
- Monitor application logs regularly

### Database Auditing
- Enable query logging in production
- Monitor slow queries
- Set up automated backups
- Track failed connection attempts

## 🚨 Incident Response

### If API Keys are Compromised

1. **Immediate Actions:**
   ```bash
   # Rotate compromised keys immediately
   # 1. Generate new API key in respective dashboard
   # 2. Update in Vercel:
   vercel env rm ANTHROPIC_API_KEY production
   vercel env add ANTHROPIC_API_KEY production
   # 3. Redeploy
   vercel --prod
   ```

2. **Post-Incident:**
   - Review access logs
   - Check for unauthorized usage
   - Update security practices
   - Document lessons learned

### If Database is Compromised

1. **Immediate Actions:**
   - Rotate database credentials
   - Review database access logs
   - Check for data exfiltration
   - Restore from backup if needed

2. **Recovery:**
   - Update `DATABASE_URL` in Vercel
   - Audit all data access
   - Notify affected users (if applicable)

## ✅ Security Checklist

### Development
- [ ] Never commit `.env` to version control
- [ ] Never hardcode API keys in source code
- [ ] Use `.env.example` for documentation
- [ ] Keep dependencies updated: `npm audit`
- [ ] Review security warnings: `npm audit fix`

### Deployment
- [ ] Verify `.env` is in `.gitignore`
- [ ] Use different API keys for dev/staging/production
- [ ] Enable HTTPS only (Vercel does this automatically)
- [ ] Configure security headers in `vercel.json`
- [ ] Limit file upload sizes

### Ongoing
- [ ] Rotate API keys every 90 days
- [ ] Monitor API usage for anomalies
- [ ] Review access logs monthly
- [ ] Keep dependencies up to date
- [ ] Perform security audits quarterly

## 📚 Resources

### Best Practices
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Vercel Security](https://vercel.com/docs/security)
- [Next.js Security](https://nextjs.org/docs/app/building-your-application/configuring/security)
- [Prisma Security](https://www.prisma.io/docs/guides/database/prototyping-schema-db-push#production-environments)

### Tools
- [npm audit](https://docs.npmjs.com/cli/v8/commands/npm-audit) - Check for vulnerabilities
- [Snyk](https://snyk.io/) - Continuous security scanning
- [Dependabot](https://github.com/dependabot) - Automated dependency updates

## 🔒 Compliance

### Data Protection
- User-uploaded documents are stored securely
- Consider GDPR compliance if serving EU users
- Implement data retention policies
- Provide data export capabilities

### Legal Considerations
- Review terms of service for Claude API
- Review terms of service for Exa API
- Ensure compliance with data privacy laws
- Implement acceptable use policies

---

**Remember:** Security is an ongoing process, not a one-time setup. Regularly review and update these practices.

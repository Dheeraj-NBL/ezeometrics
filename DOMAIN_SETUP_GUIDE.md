# 🌐 Custom Domain Setup Guide

Complete guide to connecting your custom domain to Vercel.

---

## 📋 Prerequisites

- ✅ Your app is already deployed on Vercel
- ✅ You own a domain (from GoDaddy, Namecheap, Google Domains, etc.)
- ✅ You have access to your domain's DNS settings

---

## 🎯 Step-by-Step Domain Setup

### Step 1: Add Domain in Vercel

1. **Go to your Vercel Dashboard:**
   ```
   https://vercel.com/<your-username>/ezeometrics
   ```

2. **Navigate to:** Settings → Domains

3. **Click:** "Add Domain"

4. **Enter your domain:**
   - For root domain: `ezeometrics.com`
   - For subdomain: `app.ezeometrics.com`
   - For www: `www.ezeometrics.com`

5. **Click:** "Add"

---

### Step 2: Configure DNS

Vercel will show you the DNS configuration needed. Choose one method:

---

## 🔧 Method A: Use Vercel Nameservers (Recommended)

**✅ Pros:** Automatic setup, SSL, and DNS management  
**⏱️ Time:** 5 minutes setup + 24-48 hours propagation

### At Your Domain Registrar:

1. **Login to your domain registrar** (GoDaddy, Namecheap, etc.)

2. **Find DNS/Nameserver settings**

3. **Change nameservers to:**
   ```
   ns1.vercel-dns.com
   ns2.vercel-dns.com
   ```

4. **Save changes**

5. **Return to Vercel** - it will automatically detect the change

6. **Done!** ✅ Vercel handles everything else

### Common Registrar Instructions:

**GoDaddy:**
- My Products → Domain → DNS → Nameservers → Change → Custom
- Enter Vercel's nameservers → Save

**Namecheap:**
- Domain List → Manage → Nameservers → Custom DNS
- Enter Vercel's nameservers → Save

**Google Domains:**
- My Domains → DNS → Name servers → Use custom name servers
- Enter Vercel's nameservers → Save

---

## 🔧 Method B: Manual DNS Records

**✅ Pros:** Keep existing nameservers  
**⏱️ Time:** 10 minutes setup + 5 min - 48 hours propagation

### For Root Domain (example.com):

Add these DNS records at your registrar:

```
Type: A
Name: @ (or blank)
Value: 76.76.21.21
TTL: 3600
```

### For Subdomain (app.example.com):

```
Type: CNAME
Name: app
Value: cname.vercel-dns.com
TTL: 3600
```

### For WWW (www.example.com):

```
Type: CNAME
Name: www
Value: cname.vercel-dns.com
TTL: 3600
```

---

## 🎯 Recommended Setup

For best results, add **both** your root domain and www subdomain:

1. **Add:** `ezeometrics.com` (root domain)
2. **Add:** `www.ezeometrics.com` (www subdomain)

Vercel will automatically:
- Redirect www → non-www (or vice versa, you can choose)
- Provision SSL certificates for both
- Serve your app from both URLs

---

## ⏳ DNS Propagation

After updating DNS:

- **Minimum:** 5 minutes
- **Average:** 30 minutes - 2 hours
- **Maximum:** 24-48 hours

### Check DNS Propagation:

Use these tools to check if DNS has propagated:
- [whatsmydns.net](https://www.whatsmydns.net/)
- [dnschecker.org](https://dnschecker.org/)

Enter your domain and check for:
- **A record:** Should point to `76.76.21.21`
- **CNAME record:** Should point to `cname.vercel-dns.com`

---

## 🔒 SSL Certificate

Vercel automatically provisions SSL certificates via Let's Encrypt:

- **Provisioning:** Happens automatically after DNS is configured
- **Time:** Usually within 5-10 minutes
- **Renewal:** Automatic, no action needed
- **Status:** Check in Vercel Dashboard → Domains

### SSL Status:

✅ **Valid Configuration** - Your domain is working with HTTPS  
⏳ **Pending** - Waiting for DNS propagation  
❌ **Invalid Configuration** - Check your DNS records  

---

## 🎨 Domain Settings in Vercel

After adding your domain, you can configure:

### Redirect Settings:

**Redirect www to root:**
- `www.ezeometrics.com` → `ezeometrics.com`

**Redirect root to www:**
- `ezeometrics.com` → `www.ezeometrics.com`

### Git Branch Domains:

Vercel can also assign domains to specific branches:
- `main` branch → `ezeometrics.com`
- `staging` branch → `staging.ezeometrics.com`

---

## ✅ Verification Checklist

After setup, verify everything works:

- [ ] Visit `http://yourdomain.com` - redirects to HTTPS ✅
- [ ] Visit `https://yourdomain.com` - loads your app ✅
- [ ] Visit `https://www.yourdomain.com` - works correctly ✅
- [ ] Green padlock (🔒) shows in browser ✅
- [ ] SSL certificate is valid (click padlock to check) ✅
- [ ] All pages and routes work ✅
- [ ] API endpoints work at `/api/*` ✅

---

## 🐛 Troubleshooting

### Domain Shows "Domain is not configured"

**Problem:** DNS not propagated yet  
**Solution:** Wait 30 minutes - 48 hours

### ERR_SSL_PROTOCOL_ERROR

**Problem:** SSL certificate not provisioned  
**Solution:** 
- Verify DNS records are correct
- Wait for SSL provisioning (5-10 minutes)
- Check Vercel Dashboard for certificate status

### Domain Shows Old Site

**Problem:** DNS cached or still pointing to old host  
**Solution:**
- Clear browser cache: Ctrl + Shift + Delete
- Try incognito mode
- Wait for DNS propagation
- Flush DNS cache:
  ```bash
  ipconfig /flushdns
  ```

### "This Domain is Already in Use"

**Problem:** Domain is already connected to another Vercel project  
**Solution:**
- Remove domain from other project first
- Or use a subdomain instead

### DNS Records Not Updating

**Problem:** Changes not saving at registrar  
**Solution:**
- Remove old records completely before adding new ones
- Wait 5 minutes between changes
- Contact registrar support if issues persist

---

## 🔄 Multiple Domains

You can add multiple domains to one project:

```
ezeometrics.com          → Primary
www.ezeometrics.com      → Redirects to primary
app.ezeometrics.com      → Works independently
staging.ezeometrics.com  → Separate staging site
```

Each domain can:
- Serve the same app
- Redirect to another domain
- Serve different Git branches

---

## 💡 Best Practices

### For Production:
1. **Use root domain as primary:** `ezeometrics.com`
2. **Add www subdomain:** Auto-redirect to root
3. **Use Vercel nameservers:** Easier management
4. **Enable HTTPS only:** Disable HTTP access

### For Development:
1. **Use subdomain for staging:** `staging.ezeometrics.com`
2. **Use branch deployments:** Auto-deploy preview branches
3. **Test domain before switching:** Use Vercel URL first

---

## 📊 Domain Status Reference

| Status | Meaning | Action |
|--------|---------|--------|
| ✅ Valid Configuration | Domain is live and working | None needed |
| ⏳ Pending Verification | Waiting for DNS | Wait 30 min - 48 hrs |
| ⚠️ DNS Challenge Failed | DNS records incorrect | Fix DNS records |
| ❌ Invalid Configuration | Setup incomplete | Review configuration |
| 🔒 SSL Provisioning | Certificate being issued | Wait 5-10 minutes |

---

## 🆘 Need Help?

If you're stuck:

1. **Check DNS propagation:** [whatsmydns.net](https://www.whatsmydns.net/)
2. **Review Vercel docs:** [vercel.com/docs/concepts/projects/domains](https://vercel.com/docs/concepts/projects/domains)
3. **Check domain status:** Vercel Dashboard → Your Project → Domains
4. **Contact support:** 
   - Vercel: [vercel.com/support](https://vercel.com/support)
   - Your registrar's support

---

## 📚 Registrar-Specific Guides

- [GoDaddy DNS Setup](https://www.godaddy.com/help/manage-dns-records-680)
- [Namecheap DNS Setup](https://www.namecheap.com/support/knowledgebase/article.aspx/767/10/how-to-change-dns-for-a-domain/)
- [Google Domains](https://support.google.com/domains/answer/3290350)
- [Cloudflare](https://developers.cloudflare.com/dns/manage-dns-records/how-to/create-dns-records/)

---

## ✨ Success!

Once everything is working:
- 🌐 Your app is accessible at your custom domain
- 🔒 HTTPS is enabled automatically
- 🚀 Global CDN for fast loading worldwide
- ♾️ Automatic certificate renewal
- 📊 Analytics and monitoring included

**Your site is now live! 🎉**

---

**Questions?** Check the main deployment guide: `VERCEL_DEPLOYMENT_GUIDE.md`

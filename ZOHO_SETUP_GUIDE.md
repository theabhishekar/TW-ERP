# Quick Setup Guide: Zoho CRM Integration

## What Was Done

I've successfully integrated Zoho CRM with your T-Works Client Portal. When users fill out the CRM Intake Form, their data will automatically be synced to Zoho CRM as contact records.

## What You Need To Do

### Step 1: Get Your Zoho Client ID and Secret

1. Go to **https://api-console.zoho.in/**
2. Sign in with your Zoho account
3. Click **"Add Client"** → Choose **"Server-based Applications"**
4. Fill in:
   - **Client Name**: `T-Works Client Portal`
   - **Homepage URL**: Your website URL (e.g., `https://tworks.telangana.gov.in`)
   - **Authorized Redirect URI**: `http://localhost:3000/api/zoho/callback`
5. Click **"CREATE"**
6. Copy your **Client ID** and **Client Secret**

### Step 2: Update Environment Variables

Open your `.env.local` file and add the credentials:

```env
ZOHO_CLIENT_ID=paste_your_client_id_here
ZOHO_CLIENT_SECRET=paste_your_client_secret_here
```

The refresh token and API URLs are already configured for you.

### Step 3: Restart Your Application

After adding the credentials, restart your Next.js application:

```bash
npm run dev
```

## How To Test

### Option 1: Fill Out the Form
1. Go to the CRM Intake Form on your website
2. Fill out and submit the form
3. Check your Zoho CRM → Contacts to see the new record

### Option 2: Test the Connection (Admin Only)
Make a POST request to test the connection:
```bash
curl -X POST http://localhost:3000/api/zoho/test-connection
```

### Option 3: Manual Sync
If you already have CRM intake data, manually sync it:
```bash
curl -X POST http://localhost:3000/api/zoho/sync-contact
```

## Files Created/Modified

### New Files:
- ✅ `src/lib/zoho.ts` - Zoho CRM service library
- ✅ `src/app/api/zoho/test-connection/route.ts` - Test connection endpoint
- ✅ `src/app/api/zoho/sync-contact/route.ts` - Manual sync endpoint
- ✅ `ZOHO_CRM_INTEGRATION.md` - Complete documentation
- ✅ `ZOHO_SETUP_GUIDE.md` - This file

### Modified Files:
- ✅ `src/app/api/crm-intake/route.ts` - Added Zoho sync on form submission
- ✅ `.env.local` - Added Zoho configuration
- ✅ `env.example.txt` - Added Zoho configuration template

## Field Mapping

| Form Field | → | Zoho CRM Field |
|-----------|---|----------------|
| Full Name | → | First Name, Last Name |
| Email | → | Email |
| Phone | → | Phone |
| Organization Name | → | Account Name |
| Billing Address | → | Mailing Street |
| Shipping Address | → | Other Street |
| GST Number | → | Tax Treatment |
| User Type | → | Contact Role |
| Discovery Source | → | Lead Source |

## Important Notes

✨ **User Experience First**: If Zoho sync fails, the form submission still succeeds. Users won't be blocked.

🔄 **Auto Create or Update**: If a contact with the same email exists in Zoho, it will be updated. Otherwise, a new contact is created.

🔒 **Security**: Never commit your `.env.local` file. It's already in `.gitignore`.

📝 **Logs**: Check your console logs to see sync status and any errors.

## Troubleshooting

### "Failed to refresh Zoho access token"
- Make sure `ZOHO_CLIENT_ID` and `ZOHO_CLIENT_SECRET` are correct
- Verify you're using the India data center URLs
- Check if the refresh token is still valid

### Contact not showing in Zoho CRM
- Check if there are any required fields in your Zoho CRM setup
- Look for the contact by email in Zoho CRM search
- Review any Zoho workflow rules that might be blocking creation

### Need More Help?
See the complete documentation in `ZOHO_CRM_INTEGRATION.md`

## Next Steps

1. ✅ Get your Client ID and Secret from Zoho
2. ✅ Add them to `.env.local`
3. ✅ Restart your application
4. ✅ Test by filling out the CRM Intake Form
5. ✅ Verify the contact appears in Zoho CRM

That's it! Your integration is ready to go. 🚀

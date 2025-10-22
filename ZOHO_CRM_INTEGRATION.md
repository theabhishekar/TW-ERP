# Zoho CRM Integration

This document explains the Zoho CRM integration for automatically syncing CRM intake form submissions to Zoho CRM as contact records.

## Overview

When a user completes the CRM Intake Form on the website, their data is automatically sent to Zoho CRM and created/updated as a contact record. This integration ensures that all customer information is synchronized between the portal and Zoho CRM.

## Features

- **Automatic Sync**: Form submissions are automatically synced to Zoho CRM
- **Create or Update**: If a contact with the same email exists, it will be updated; otherwise, a new contact is created
- **Field Mapping**: All form fields are properly mapped to Zoho CRM contact fields
- **Error Handling**: If Zoho sync fails, the form submission still succeeds (user experience is not blocked)
- **Token Management**: Access tokens are automatically refreshed and cached

## Setup Instructions

### 1. Get Zoho CRM API Credentials

1. Go to [Zoho API Console](https://api-console.zoho.in/)
2. Sign in with your Zoho account
3. Click "Add Client" or "Self Client"
4. Choose "Server-based Applications"
5. Fill in the required details:
   - Client Name: `T-Works Client Portal`
   - Homepage URL: Your website URL
   - Authorized Redirect URI: `http://localhost:3000/api/zoho/callback` (for testing)
6. Click "CREATE"
7. Note down your **Client ID** and **Client Secret**

### 2. Generate Refresh Token

To generate a refresh token, you need to go through the OAuth flow:

#### Option A: Using Zoho's OAuth Playground
1. Go to [Zoho OAuth Playground](https://accounts.zoho.in/developerconsole)
2. Use your Client ID and Client Secret
3. Request for scope: `ZohoCRM.modules.ALL`
4. Complete the OAuth flow
5. Copy the generated **Refresh Token**

#### Option B: Manual OAuth Flow
1. Build the authorization URL:
   ```
   https://accounts.zoho.in/oauth/v2/auth?scope=ZohoCRM.modules.ALL&client_id=YOUR_CLIENT_ID&response_type=code&access_type=offline&redirect_uri=YOUR_REDIRECT_URI
   ```
2. Visit this URL in your browser and authorize
3. You'll be redirected with a `code` parameter
4. Exchange the code for a refresh token:
   ```bash
   curl -X POST https://accounts.zoho.in/oauth/v2/token \
     -d "code=YOUR_CODE" \
     -d "client_id=YOUR_CLIENT_ID" \
     -d "client_secret=YOUR_CLIENT_SECRET" \
     -d "redirect_uri=YOUR_REDIRECT_URI" \
     -d "grant_type=authorization_code"
   ```
5. Copy the `refresh_token` from the response

**Note**: You already have a refresh token: `1000.58819b8d4baffacc5e79b6536a879f38.919ee292999317a1bc2954dc0ea5a156`

### 3. Configure Environment Variables

Add the following variables to your `.env` file:

```env
# Zoho CRM Configuration
ZOHO_CLIENT_ID=your_client_id_here
ZOHO_CLIENT_SECRET=your_client_secret_here
ZOHO_REFRESH_TOKEN=1000.58819b8d4baffacc5e79b6536a879f38.919ee292999317a1bc2954dc0ea5a156
ZOHO_API_DOMAIN=https://www.zohoapis.in
ZOHO_ACCOUNTS_URL=https://accounts.zoho.in
```

**Data Center URLs**:
- **India**: `https://www.zohoapis.in` and `https://accounts.zoho.in`
- **US**: `https://www.zohoapis.com` and `https://accounts.zoho.com`
- **EU**: `https://www.zohoapis.eu` and `https://accounts.zoho.eu`
- **Australia**: `https://www.zohoapis.com.au` and `https://accounts.zoho.com.au`
- **Japan**: `https://www.zohoapis.jp` and `https://accounts.zoho.jp`
- **China**: `https://www.zohoapis.com.cn` and `https://accounts.zoho.com.cn`

### 4. Restart Your Application

After adding the environment variables, restart your Next.js application:

```bash
npm run dev
```

## Field Mapping

The following fields from the CRM Intake Form are mapped to Zoho CRM Contact fields:

| CRM Intake Form Field | Zoho CRM Contact Field | Notes |
|----------------------|------------------------|-------|
| Full Name | First_Name, Last_Name, Full_Name | Name is split into first and last name |
| Email | Email | Primary contact email |
| Phone | Phone | Contact phone number |
| Organization/Company/University Name | Account_Name | Organization name |
| Billing Address | Mailing_Street | Primary address |
| Shipping Address | Other_Street | Secondary address |
| GST Number | Tax_Treatment | GST/Tax information |
| Role/Designation (User Type) | Contact_Role | Individual, Startup, Industry, etc. |
| How did you hear about T-Works? | Lead_Source | Discovery source |
| Combined Info | Description | User type + Discovery source details |

## Testing the Integration

### Test Connection

To verify that your Zoho credentials are working:

1. Make sure you're logged in as an admin
2. Make a POST request to `/api/zoho/test-connection`
3. You should receive a success response

Example using curl:
```bash
curl -X POST http://localhost:3000/api/zoho/test-connection \
  -H "Cookie: your-auth-cookie"
```

### Manual Sync

To manually sync your CRM intake data to Zoho:

1. Make sure you have completed the CRM intake form
2. Make a POST request to `/api/zoho/sync-contact`
3. Your data will be synced to Zoho CRM

Example using curl:
```bash
curl -X POST http://localhost:3000/api/zoho/sync-contact \
  -H "Cookie: your-auth-cookie"
```

### Test via Form Submission

1. Log in to your portal
2. Navigate to the CRM Intake Form
3. Fill out and submit the form
4. Check the browser console for sync confirmation
5. Verify the contact was created in Zoho CRM

## How It Works

### Automatic Sync Flow

1. User fills out the CRM Intake Form
2. Form data is validated and saved to the database
3. Data is automatically sent to Zoho CRM:
   - System searches for existing contact by email
   - If found: Contact is updated with new information
   - If not found: New contact is created
4. Response includes sync status
5. User is redirected to the appropriate page

### Error Handling

- If Zoho sync fails, the form submission still succeeds
- Errors are logged to the console
- User experience is not blocked by Zoho API failures
- Sync can be retried manually via the API endpoint

### Token Management

- Access tokens are automatically refreshed when needed
- Tokens are cached to minimize API calls
- Refresh happens 5 minutes before expiration
- Token errors are logged for debugging

## API Endpoints

### POST `/api/crm-intake`
Main endpoint for CRM intake form submission. Automatically syncs data to Zoho.

**Response**:
```json
{
  "success": true,
  "data": { /* CRM intake data */ },
  "zoho": {
    "synced": true,
    "contactId": "5555000000123456",
    "isNew": false
  }
}
```

### POST `/api/zoho/test-connection`
Test Zoho CRM connection (Admin only).

**Response**:
```json
{
  "success": true,
  "message": "Successfully connected to Zoho CRM",
  "hasToken": true
}
```

### POST `/api/zoho/sync-contact`
Manually sync user's CRM intake data to Zoho.

**Response**:
```json
{
  "success": true,
  "message": "Contact updated in Zoho CRM",
  "contactId": "5555000000123456",
  "isNew": false
}
```

## Troubleshooting

### "Failed to refresh Zoho access token"

**Possible causes**:
- Invalid Client ID or Client Secret
- Invalid or expired Refresh Token
- Wrong API domain or accounts URL
- Network connectivity issues

**Solution**:
1. Verify your credentials in `.env`
2. Make sure the refresh token is valid
3. Check the data center URLs match your Zoho account
4. Test the connection using `/api/zoho/test-connection`

### "Failed to create/update Zoho contact"

**Possible causes**:
- Missing required fields in Zoho CRM
- API rate limits exceeded
- Zoho CRM permissions not granted
- Invalid field mapping

**Solution**:
1. Check Zoho CRM required fields configuration
2. Verify the OAuth scope includes `ZohoCRM.modules.ALL`
3. Check API usage limits in Zoho console
4. Review field mappings in `src/lib/zoho.ts`

### Contact not appearing in Zoho CRM

**Possible causes**:
- Contact was created but in a different module
- Zoho CRM filters hiding the contact
- Workflow rules preventing creation
- Duplicate detection rules

**Solution**:
1. Search for the contact by email in Zoho CRM
2. Check all contact views (not just default)
3. Review Zoho CRM workflow rules
4. Check duplicate detection settings

### Sync succeeds but data is incorrect

**Possible causes**:
- Field mapping mismatch
- Data transformation issues
- Custom fields in Zoho CRM

**Solution**:
1. Review field mappings in `src/lib/zoho.ts`
2. Check the `mapCRMIntakeToZohoContact` function
3. Verify custom field API names in Zoho CRM
4. Test with the `/api/zoho/sync-contact` endpoint

## Security Considerations

1. **Never commit credentials**: Keep `.env` file out of version control
2. **Use environment variables**: Store all secrets in environment variables
3. **Restrict API scope**: Only request necessary Zoho CRM permissions
4. **Monitor API usage**: Keep track of API call limits
5. **Rotate tokens**: Periodically regenerate refresh tokens
6. **Admin-only endpoints**: Test endpoints are restricted to admins

## Maintenance

### Updating Field Mappings

To add or modify field mappings:

1. Edit `src/lib/zoho.ts`
2. Update the `mapCRMIntakeToZohoContact` function
3. Add new fields to the `ZohoContactData` interface
4. Test the changes with `/api/zoho/sync-contact`

### Handling API Changes

If Zoho updates their API:

1. Review the [Zoho CRM API documentation](https://www.zoho.com/crm/developer/docs/api/v6/)
2. Update API endpoints in `src/lib/zoho.ts`
3. Test all integration points
4. Update this documentation

## Support

For issues related to:
- **Zoho CRM API**: [Zoho Developer Forums](https://help.zoho.com/portal/en/community/zoho-crm)
- **Integration Code**: Check the implementation in `src/lib/zoho.ts`
- **Form Issues**: Check `src/app/api/crm-intake/route.ts`

## Resources

- [Zoho CRM API Documentation](https://www.zoho.com/crm/developer/docs/api/v6/)
- [Zoho OAuth 2.0 Guide](https://www.zoho.com/crm/developer/docs/api/v6/oauth-overview.html)
- [Zoho API Console](https://api-console.zoho.in/)
- [Zoho CRM Modules](https://www.zoho.com/crm/developer/docs/api/v6/modules-api.html)

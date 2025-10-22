# Zoho CRM Field Mapping Update

## Overview
Updated the Zoho CRM integration to correctly map CRM Intake Form fields to the proper Zoho Contacts API field names based on the actual Zoho CRM field structure.

## Date
October 22, 2025

---

## Zoho CRM Field Mappings

### Official Zoho Contact Fields
Based on your Zoho CRM setup, here are the field mappings:

| Field Label | API Name | Data Type | Form Field |
|------------|----------|-----------|------------|
| First Name | `First_Name` | Single Line | First part of Full Name |
| Last Name | `Last_Name` | Single Line | Last part of Full Name |
| Email | `Email` | Email (Unique) | Email |
| Phone | `Phone` | Phone | Phone |
| Title | `Title` | Single Line | Role/Designation (userType) |
| Account Name | `Account_Name` | Lookup | Organization/Company/University Name |
| Billing Address | `Multi_Line` | Multi Line (Small) | Billing Address |
| Shipping Address | `Shipping_Address` | Multi Line (Small) | Shipping Address |
| Description | `Description` | Multi Line (Large) | Combined info (Role, Discovery Source, GST) |
| How did you hear about T-Works | `How_did_you_know_about_T_Works` | Multiselect | Discovery Source |
| Vendor Name | `Vendor_Name` | Lookup | Organization Name (only for Vendors) |

---

## Updated Code Changes

### File Modified: `src/lib/zoho.ts`

#### 1. Updated Interface Definition
```typescript
interface ZohoContactData {
  First_Name?: string; // First Name field
  Last_Name?: string; // Last Name field
  Email: string; // Email field (Unique)
  Phone?: string; // Phone field
  Account_Name?: string; // Account Name (Lookup) - Organization
  Multi_Line?: string; // Billing Address (Multi Line Small)
  Shipping_Address?: string; // Shipping Address (Multi Line Small)
  Description?: string; // Description (Multi Line Large)
  How_did_you_know_about_T_Works?: string[]; // How did you hear about T-Works (Multiselect)
  Title?: string; // Title (Single Line) - Role/Designation
  Vendor_Name?: string; // Vendor Name (Lookup) - if user type is Vendor
  [key: string]: any; // Allow custom fields
}
```

**Key Changes:**
- Removed old incorrect field names (`Mailing_Street`, `Other_Street`, `Lead_Source`, etc.)
- Added correct API names matching your Zoho CRM setup
- Changed `How_did_you_know_about_T_Works` to accept array (multiselect field)
- Added `Multi_Line` for Billing Address (correct API name)
- Added `Shipping_Address` for Shipping Address
- Added `Vendor_Name` for Vendor lookup field

#### 2. Updated Mapping Function
The `mapCRMIntakeToZohoContact()` function now properly maps:

```typescript
const zohoContact: ZohoContactData = {
  First_Name: firstName,
  Last_Name: lastName,
  Email: data.email,
  Phone: data.phone,
  Multi_Line: data.billingAddress, // Billing Address -> Multi_Line field
  Shipping_Address: data.shippingAddress, // Shipping Address field
  Description: descriptionParts.join('\n'), // Description field with all info
  How_did_you_know_about_T_Works: [discoverySourceValue], // Multiselect field expects array
  Title: contactRole // Title field for Role/Designation
};
```

**Field Mapping Details:**

1. **Full Name Split:**
   - `fullName` → Split into `First_Name` and `Last_Name`
   - Example: "John Doe" → First_Name: "John", Last_Name: "Doe"

2. **Billing Address:**
   - Form field: `billingAddress`
   - Zoho field: `Multi_Line` (Multi Line Small)

3. **Shipping Address:**
   - Form field: `shippingAddress`
   - Zoho field: `Shipping_Address` (Multi Line Small)

4. **Description Field:**
   - Combines multiple pieces of information:
     - Role/Designation
     - Discovery Source
     - GST Number (if provided)
   - Format: Multi-line text with each piece on a new line

5. **Discovery Source:**
   - Form field: `discoverySource`
   - Zoho field: `How_did_you_know_about_T_Works` (Multiselect)
   - **Important:** Multiselect fields require an array format
   - Mapping:
     - NEWSLETTER → "Newsletter"
     - SOCIAL_MEDIA → "Social Media"
     - WEBSITE → "Website"
     - WALK_IN → "Walk-in"
     - REFERRAL → "Referral"
     - OTHER → Custom value from `otherSource`

6. **Role/Designation (Title):**
   - Form field: `userType`
   - Zoho field: `Title` (Single Line)
   - Mapping:
     - INDIVIDUAL → "Individual"
     - STARTUP → "Startup"
     - INDUSTRY_CORPORATION → "Industry / Corporation"
     - ACADEMIA_UNIVERSITY → "Academia / University"
     - VENDOR → "Vendor"
     - OTHER → Custom value from `otherUserType`

7. **Organization Name:**
   - Form field: `organizationName`
   - Zoho field: `Account_Name` (Lookup)
   - Only added if the field has a value

8. **Vendor Name:**
   - Form field: `organizationName` (when userType is VENDOR)
   - Zoho field: `Vendor_Name` (Lookup)
   - Only added for Vendor user type

---

## Complete Form Field to Zoho Mapping

| CRM Intake Form Field | Zoho Contact Field | API Name | Notes |
|----------------------|-------------------|----------|-------|
| Full Name | First Name + Last Name | `First_Name`, `Last_Name` | Split on space |
| Email | Email | `Email` | Unique field |
| Phone | Phone | `Phone` | - |
| Organization/Company/University Name | Account Name | `Account_Name` | Lookup field |
| Organization Name (for Vendors) | Vendor Name | `Vendor_Name` | Lookup field, only for Vendors |
| Billing Address | Billing Address | `Multi_Line` | Multi Line (Small) |
| Shipping Address | Shipping Address | `Shipping_Address` | Multi Line (Small) |
| User Type (Role/Designation) | Title | `Title` | Single Line |
| GST Number | Description | `Description` | Included in description text |
| How did you hear about T-Works | How did you hear about T-Works | `How_did_you_know_about_T_Works` | Multiselect (array) |

---

## Testing Instructions

### 1. Test with New Contact
1. Go to http://localhost:3000/crm-intake
2. Fill in all required fields:
   - Select a Role/Designation (e.g., "Individual")
   - Enter Full Name (e.g., "John Doe")
   - Enter Email (unique email)
   - Enter Phone number
   - Fill Billing Address
   - Fill Shipping Address
   - Select "How did you hear about T-Works"
3. Submit the form
4. Check Zoho CRM Contacts module
5. Verify all fields are populated correctly:
   - ✅ First Name: "John"
   - ✅ Last Name: "Doe"
   - ✅ Email: (your email)
   - ✅ Phone: (your phone)
   - ✅ Title: "Individual"
   - ✅ Billing Address: (your billing address in Multi_Line field)
   - ✅ Shipping Address: (your shipping address)
   - ✅ Description: Contains role and discovery source
   - ✅ How did you hear about T-Works: Selected value(s)

### 2. Test with Organization
1. Select "Startup" or "Industry / Corporation"
2. Fill Organization/Company/University Name
3. Fill GST Number (required for these types)
4. Submit form
5. Check Zoho CRM:
   - ✅ Account Name: (organization name)
   - ✅ Description: Should include GST number

### 3. Test with Vendor
1. Select "Vendor" as Role/Designation
2. Fill Organization/Company/University Name
3. Submit form
4. Check Zoho CRM:
   - ✅ Vendor Name: (organization name)

### 4. Test Update Existing Contact
1. Submit form with an email that already exists in Zoho
2. Verify the contact is updated (not duplicated)
3. Check that all fields are refreshed with new data

---

## Important Notes

### Multiselect Field Format
- `How_did_you_know_about_T_Works` is a **Multiselect** field
- Must send as an array: `["Newsletter"]` not `"Newsletter"`
- Can contain multiple values: `["Newsletter", "Social Media"]`

### Lookup Fields
- `Account_Name` and `Vendor_Name` are **Lookup** fields
- Currently sending organization name as string
- Zoho will attempt to match or create the account/vendor
- For better control, you may need to:
  1. First search for the Account/Vendor by name
  2. Get the record ID
  3. Send the ID instead of the name

### Required Fields
Zoho CRM requires:
- ✅ `Last_Name` - We default to "N/A" if only one word provided
- ✅ `Email` - Unique field, used for searching existing contacts

### Description Field
The `Description` field now contains:
```
Role/Designation: Individual
How did you hear about T-Works: Social Media
GST Number: 29ABCDE1234F1Z5 (if applicable)
```

---

## API Request Example

When you submit the CRM Intake Form, the following data structure is sent to Zoho:

```json
{
  "data": [
    {
      "First_Name": "John",
      "Last_Name": "Doe",
      "Email": "john.doe@example.com",
      "Phone": "+91 9876543210",
      "Title": "Individual",
      "Multi_Line": "123 Main Street, Apartment 4B, Hyderabad, Telangana, 500001",
      "Shipping_Address": "456 Park Avenue, Building C, Mumbai, Maharashtra, 400001",
      "Description": "Role/Designation: Individual\nHow did you hear about T-Works: Social Media",
      "How_did_you_know_about_T_Works": ["Social Media"],
      "Account_Name": "Tech Company Ltd"
    }
  ],
  "trigger": ["approval", "workflow", "blueprint"]
}
```

---

## Troubleshooting

### Issue: Fields Not Showing in Zoho
**Solution:** Verify the API names in your Zoho CRM match exactly:
1. Go to Setup → APIs → API Names
2. Check Contacts module field API names
3. Ensure exact match (case-sensitive)

### Issue: Multiselect Field Not Working
**Solution:** Ensure the values match Zoho picklist options:
1. Go to Setup → Customization → Modules → Contacts
2. Check "How did you hear about T-Works" field
3. Verify picklist values match our mapping exactly

### Issue: Lookup Fields Not Linking
**Solution:** For `Account_Name` and `Vendor_Name`:
1. These fields may need record IDs instead of names
2. Check Zoho settings for lookup field behavior
3. Consider pre-searching for existing records

### Issue: Billing Address Empty
**Solution:** Check that:
1. The field API name is exactly `Multi_Line`
2. The field type is "Multi Line (Small)"
3. The form field `billingAddress` has a value

---

## Console Logging

For debugging, check the console logs:

```
📋 Zoho Contact Data being sent: {...}
🔄 Starting Zoho CRM sync...
📝 Getting access token for create operation...
✅ Using cached Zoho access token
📤 Creating Zoho contact with payload: {...}
🔗 API URL: https://www.zohoapis.in/crm/v6/Contacts
📥 Zoho API response status: 201 Created
✅ Zoho create contact response: {...}
✅ Zoho CRM sync successful: {...}
```

---

## Summary of Changes

✅ **Fixed:** Billing Address field mapping (`Mailing_Street` → `Multi_Line`)
✅ **Fixed:** Shipping Address field mapping (`Other_Street` → `Shipping_Address`)
✅ **Fixed:** Discovery source field mapping (`Lead_Source` → `How_did_you_know_about_T_Works`)
✅ **Fixed:** Discovery source format (string → array for multiselect)
✅ **Fixed:** Description now includes all relevant information
✅ **Added:** Proper support for Vendor Name lookup field
✅ **Added:** GST information in Description field
✅ **Improved:** More comprehensive logging for debugging

---

## Next Steps

1. ✅ Test the form submission with various user types
2. ✅ Verify all fields appear correctly in Zoho CRM
3. ✅ Check that multiselect values match your Zoho picklist
4. ✅ Ensure lookup fields work as expected
5. ✅ Monitor console logs for any errors

---

## Support

If you encounter any issues:
1. Check the browser console for detailed error logs
2. Check the server logs (terminal where Next.js is running)
3. Verify your Zoho CRM field API names match exactly
4. Ensure your Zoho OAuth credentials are correct in `.env` file

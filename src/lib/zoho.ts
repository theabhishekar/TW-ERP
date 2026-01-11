// @ts-nocheck
/**
 * Zoho CRM Integration Library
 * Handles authentication and API requests to Zoho CRM
 */

interface ZohoTokenResponse {
  access_token: string;
  api_domain: string;
  token_type: string;
  expires_in: number;
}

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
  Role?: string[]; // Role (Multiselect) - User type/designation
  Organization_Name?: string; // Organization/Company/University Name (Single Line)
  [key: string]: any; // Allow custom fields
}

interface ZohoApiResponse {
  data: Array<{
    code: string;
    details: {
      id: string;
      Modified_Time: string;
      Modified_By: {
        name: string;
        id: string;
      };
      Created_Time: string;
      Created_By: {
        name: string;
        id: string;
      };
    };
    message: string;
    status: string;
  }>;
}

class ZohoService {
  private refreshToken: string;
  private clientId: string;
  private clientSecret: string;
  private apiDomain: string;
  private accountsUrl: string;
  private cachedAccessToken: string | null = null;
  private tokenExpiresAt: number = 0;

  constructor() {
    this.refreshToken =
      process.env.ZOHO_REFRESH_TOKEN ||
      '1000.58819b8d4baffacc5e79b6536a879f38.919ee292999317a1bc2954dc0ea5a156';
    this.clientId = process.env.ZOHO_CLIENT_ID || '';
    this.clientSecret = process.env.ZOHO_CLIENT_SECRET || '';
    this.apiDomain = process.env.ZOHO_API_DOMAIN || 'https://www.zohoapis.in';
    this.accountsUrl =
      process.env.ZOHO_ACCOUNTS_URL || 'https://accounts.zoho.in';

    // Log configuration status (without exposing sensitive data)
    console.log('Zoho CRM Configuration Status:', {
      hasClientId: !!this.clientId,
      hasClientSecret: !!this.clientSecret,
      hasRefreshToken: !!this.refreshToken,
      apiDomain: this.apiDomain,
      accountsUrl: this.accountsUrl
    });

    // Validate required credentials
    if (!this.clientId || !this.clientSecret) {
      console.error(
        '❌ ZOHO_CLIENT_ID or ZOHO_CLIENT_SECRET is missing in environment variables!'
      );
    }
  }

  /**
   * Get a valid access token (cached or refreshed)
   */
  private async getAccessToken(): Promise<string> {
    // Return cached token if still valid (with 5 minute buffer)
    const now = Date.now();
    if (this.cachedAccessToken && this.tokenExpiresAt > now + 300000) {
      console.log('✅ Using cached Zoho access token');
      return this.cachedAccessToken;
    }

    console.log('🔄 Refreshing Zoho access token...');

    // Refresh the access token
    const params = new URLSearchParams({
      refresh_token: this.refreshToken,
      client_id: this.clientId,
      client_secret: this.clientSecret,
      grant_type: 'refresh_token'
    });

    try {
      const tokenUrl = `${this.accountsUrl}/oauth/v2/token`;
      console.log('🔗 Token URL:', tokenUrl);

      const response = await fetch(tokenUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: params.toString()
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Zoho token refresh failed:', {
          status: response.status,
          statusText: response.statusText,
          error: errorText
        });
        throw new Error(
          `Failed to refresh Zoho access token: ${response.status} - ${errorText}`
        );
      }

      const data: ZohoTokenResponse = await response.json();

      // Cache the token
      this.cachedAccessToken = data.access_token;
      this.tokenExpiresAt = now + data.expires_in * 1000;

      console.log('✅ Zoho access token refreshed successfully');

      return data.access_token;
    } catch (error) {
      console.error('❌ Error refreshing Zoho access token:', error);
      throw error;
    }
  }

  /**
   * Map CRM Intake data to Zoho Contact format
   */
  private mapCRMIntakeToZohoContact(data: {
    fullName: string;
    email: string;
    phone: string;
    organizationName?: string;
    userType: string;
    otherUserType?: string;
    billingAddress: string;
    shippingAddress: string;
    gst?: string;
    discoverySource: string;
    otherSource?: string;
  }): ZohoContactData {
    // Split full name into first and last name
    const nameParts = data.fullName.trim().split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || 'N/A'; // Zoho requires last name

    // Map user type to a readable format
    const userTypeMap: Record<string, string> = {
      INDIVIDUAL: 'Individual',
      STARTUP: 'Startup',
      INDUSTRY_CORPORATION: 'Industry / Corporation',
      ACADEMIA_UNIVERSITY: 'Academia / University',
      VENDOR: 'Vendor',
      OTHER: data.otherUserType || 'Other'
    };

    // Map discovery source to multiselect array format
    // Zoho multiselect fields expect an array of values
    const discoverySourceMap: Record<string, string> = {
      NEWSLETTER: 'Newsletter',
      SOCIAL_MEDIA: 'Social Media',
      WEBSITE: 'Website',
      WALK_IN: 'Walk-in',
      REFERRAL: 'Referral',
      OTHER: data.otherSource || 'Other'
    };

    const contactRole = userTypeMap[data.userType] || data.userType;
    const discoverySourceValue =
      discoverySourceMap[data.discoverySource] || data.discoverySource;

    // Build description with all relevant information
    const descriptionParts = [
      `Role/Designation: ${contactRole}`,
      `How did you hear about T-Works: ${discoverySourceValue}`
    ];

    if (data.gst) {
      descriptionParts.push(`GST Number: ${data.gst}`);
    }

    const zohoContact: ZohoContactData = {
      First_Name: firstName,
      Last_Name: lastName,
      Email: data.email,
      Phone: data.phone,
      Multi_Line: data.billingAddress, // Billing Address -> Multi_Line field
      Shipping_Address: data.shippingAddress, // Shipping Address field
      Description: descriptionParts.join('\n'), // Description field with all info
      How_did_you_know_about_T_Works: [discoverySourceValue], // Multiselect field expects array
      Title: contactRole, // Title field for Role/Designation
      Role: [contactRole], // Role field (Multiselect) - User type/designation
      Organization_Name: data.organizationName || '' // Organization/Company/University Name (Single Line)
    };

    // Add Account_Name (Lookup field) for organization
    if (data.organizationName && data.organizationName.trim()) {
      zohoContact.Account_Name = data.organizationName;
    }

    // Add Vendor_Name (Lookup field) if user type is Vendor
    // Note: This is a lookup field, you may need to provide the Vendor record ID
    // For now, we'll add it to the description if it's a vendor
    if (data.userType === 'VENDOR' && data.organizationName) {
      zohoContact.Vendor_Name = data.organizationName;
    }

    // Log the data being sent for debugging
    console.log(
      '📋 Zoho Contact Data being sent:',
      JSON.stringify(zohoContact, null, 2)
    );

    return zohoContact;
  }

  /**
   * Create a contact in Zoho CRM
   */
  async createContact(contactData: ZohoContactData): Promise<ZohoApiResponse> {
    console.log('📝 Getting access token for create operation...');
    const accessToken = await this.getAccessToken();

    const payload = {
      data: [contactData],
      trigger: ['approval', 'workflow', 'blueprint']
    };

    console.log(
      '📤 Creating Zoho contact with payload:',
      JSON.stringify(payload, null, 2)
    );

    const apiUrl = `${this.apiDomain}/crm/v6/Contacts`;
    console.log('🔗 API URL:', apiUrl);

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        Authorization: `Zoho-oauthtoken ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    console.log(
      '📥 Zoho API response status:',
      response.status,
      response.statusText
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Zoho API error:', {
        status: response.status,
        statusText: response.statusText,
        error: errorText
      });
      throw new Error(
        `Failed to create Zoho contact: ${response.status} - ${errorText}`
      );
    }

    const result: ZohoApiResponse = await response.json();
    console.log(
      '✅ Zoho create contact response:',
      JSON.stringify(result, null, 2)
    );
    return result;
  }

  /**
   * Search for an existing contact by email
   */
  async searchContactByEmail(email: string): Promise<any> {
    const accessToken = await this.getAccessToken();

    const response = await fetch(
      `${this.apiDomain}/crm/v6/Contacts/search?email=${encodeURIComponent(email)}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Zoho-oauthtoken ${accessToken}`
        }
      }
    );

    if (response.status === 204) {
      // No content - contact not found
      return null;
    }

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Zoho search error:', errorText);
      throw new Error(`Failed to search Zoho contact: ${response.status}`);
    }

    const result = await response.json();
    return result.data?.[0] || null;
  }

  /**
   * Update an existing contact in Zoho CRM
   */
  async updateContact(
    contactId: string,
    contactData: ZohoContactData
  ): Promise<ZohoApiResponse> {
    const accessToken = await this.getAccessToken();

    const payload = {
      data: [contactData],
      trigger: ['approval', 'workflow', 'blueprint']
    };

    console.log(
      'Updating Zoho contact with payload:',
      JSON.stringify(payload, null, 2)
    );

    const response = await fetch(
      `${this.apiDomain}/crm/v6/Contacts/${contactId}`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Zoho-oauthtoken ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Zoho API error:', errorText);
      throw new Error(`Failed to update Zoho contact: ${response.status}`);
    }

    const result: ZohoApiResponse = await response.json();
    console.log(
      'Zoho update contact response:',
      JSON.stringify(result, null, 2)
    );
    return result;
  }

  /**
   * Create or update a contact from CRM Intake data
   */
  async syncCRMIntakeToZoho(crmIntakeData: {
    fullName: string;
    email: string;
    phone: string;
    organizationName?: string;
    userType: string;
    otherUserType?: string;
    billingAddress: string;
    shippingAddress: string;
    gst?: string;
    discoverySource: string;
    otherSource?: string;
  }): Promise<{ success: boolean; contactId: string; isNew: boolean }> {
    try {
      // Map the data
      const contactData = this.mapCRMIntakeToZohoContact(crmIntakeData);

      // Check if contact already exists
      const existingContact = await this.searchContactByEmail(
        crmIntakeData.email
      );

      let result: ZohoApiResponse;
      let isNew = true;

      if (existingContact) {
        // Update existing contact
        console.log('Updating existing Zoho contact:', existingContact.id);
        result = await this.updateContact(existingContact.id, contactData);
        isNew = false;
      } else {
        // Create new contact
        console.log('Creating new Zoho contact');
        result = await this.createContact(contactData);
      }

      // Extract contact ID from response
      const contactId = result.data[0]?.details?.id || existingContact?.id;

      return {
        success: true,
        contactId,
        isNew
      };
    } catch (error) {
      console.error('Error syncing to Zoho CRM:', error);
      throw error;
    }
  }
}

// Export a singleton instance
export const zohoService = new ZohoService();

// Export types
export type { ZohoContactData, ZohoApiResponse };

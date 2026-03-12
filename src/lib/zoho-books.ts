/**
 * Zoho Books Integration Library
 * Handles authentication and API requests to Zoho Books (Estimates, Items, etc.)
 */

interface ZohoBooksTokenResponse {
  access_token: string;
  api_domain: string;
  token_type: string;
  expires_in: number;
}

export interface ZohoEstimate {
  estimate_id: string;
  estimate_number: string;
  customer_name: string;
  date: string;
  total: number;
  status: string;
  currency_symbol: string;
}

export interface ZohoBookItem {
  item_id: string;
  name: string;
  rate: number;
  hsn_or_sac: string;
  tax_id: string;
  tax_name: string;
  tax_percentage: number;
}

class ZohoBooksService {
  private refreshToken: string;
  private clientId: string;
  private clientSecret: string;
  private organizationId: string;
  private apiDomain: string;
  private accountsUrl: string;
  private cachedAccessToken: string | null = null;
  private tokenExpiresAt: number = 0;

  constructor() {
    this.refreshToken = process.env.ZOHO_REFRESH_TOKEN || '';
    this.clientId = process.env.ZOHO_CLIENT_ID || '';
    this.clientSecret = process.env.ZOHO_CLIENT_SECRET || '';
    this.organizationId = process.env.ZOHO_BOOKS_ORG_ID || '';
    this.apiDomain = process.env.ZOHO_API_DOMAIN || 'https://www.zohoapis.in';
    this.accountsUrl =
      process.env.ZOHO_ACCOUNTS_URL || 'https://accounts.zoho.in';
  }

  /**
   * Universal fetch helper using https module to handle SSL issues
   */
  private async request(url: string, options: any = {}) {
    const https = await import('https');
    const parsedUrl = new URL(url);

    return new Promise((resolve, reject) => {
      const body = options.body || '';
      const requestOptions = {
        hostname: parsedUrl.hostname,
        path: parsedUrl.pathname + parsedUrl.search,
        method: options.method || 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...options.headers
        },
        rejectUnauthorized: false // Bypassing SSL for local dev issues with Zoho
      };

      if (body) {
        requestOptions.headers['Content-Length'] = Buffer.byteLength(body);
      }

      const req = https.request(requestOptions, (res) => {
        const chunks: any[] = [];
        res.on('data', (d) => {
          chunks.push(d);
        });
        res.on('end', () => {
          const responseBuffer = Buffer.concat(chunks);

          if (res.statusCode && res.statusCode >= 400) {
            try {
              const data = JSON.parse(responseBuffer.toString());
              reject(
                new Error(data.message || `Zoho API Error (${res.statusCode})`)
              );
            } catch (e) {
              reject(new Error(`Zoho API Error (${res.statusCode})`));
            }
            return;
          }

          if (options.isBuffer) {
            resolve(responseBuffer);
            return;
          }

          try {
            const responseString = responseBuffer.toString();
            const data = responseString ? JSON.parse(responseString) : {};
            resolve(data);
          } catch (e) {
            reject(new Error(`Failed to parse Zoho response`));
          }
        });
      });

      req.on('error', (e) => reject(e));
      if (body) req.write(body);
      req.end();
    });
  }

  /**
   * Get a valid access token
   */
  private async getAccessToken(): Promise<string> {
    const now = Date.now();
    if (this.cachedAccessToken && this.tokenExpiresAt > now + 300000) {
      return this.cachedAccessToken;
    }

    const params = new URLSearchParams({
      refresh_token: this.refreshToken,
      client_id: this.clientId,
      client_secret: this.clientSecret,
      grant_type: 'refresh_token'
    });

    try {
      const data: any = await this.request(
        `${this.accountsUrl}/oauth/v2/token`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          body: params.toString()
        }
      );

      this.cachedAccessToken = data.access_token;
      this.tokenExpiresAt = now + data.expires_in * 1000;
      return data.access_token;
    } catch (error) {
      console.error('❌ Error refreshing Zoho access token:', error);
      throw error;
    }
  }

  /**
   * Universal fetch for Zoho Books with Org ID
   */
  private async booksFetch(endpoint: string, options: any = {}) {
    const accessToken = await this.getAccessToken();
    const url = new URL(`${this.apiDomain}/books/v3/${endpoint}`);
    url.searchParams.append('organization_id', this.organizationId);

    return this.request(url.toString(), {
      ...options,
      headers: {
        Authorization: `Zoho-oauthtoken ${accessToken}`,
        ...options.headers
      }
    });
  }

  /**
   * Fetch all estimates (Quotations)
   */
  async getEstimates(): Promise<ZohoEstimate[]> {
    const result = (await this.booksFetch('estimates')) as any;
    return result.estimates || [];
  }

  /**
   * Fetch a single estimate detail
   */
  async getEstimateById(id: string) {
    const result = (await this.booksFetch(`estimates/${id}`)) as any;
    return result.estimate;
  }

  /**
   * Fetch all contact/customers with pagination
   */
  async getContacts() {
    let allContacts: any[] = [];
    let page = 1;
    let hasMore = true;

    while (hasMore) {
      const url = `contacts?page=${page}&per_page=200&status=active`;
      const result = (await this.booksFetch(url)) as any;

      if (result.contacts) {
        allContacts = [...allContacts, ...result.contacts];
      }

      hasMore = result.page_context?.has_more_page || false;
      page++;

      // Safety break to prevent infinite loops
      if (page > 20) break;
    }

    return allContacts;
  }

  /**
   * Fetch all items with pagination
   */
  async getItems(): Promise<ZohoBookItem[]> {
    let allItems: any[] = [];
    let page = 1;
    let hasMore = true;

    while (hasMore) {
      const url = `items?page=${page}&per_page=200&status=active`;
      const result = (await this.booksFetch(url)) as any;

      if (result.items) {
        allItems = [...allItems, ...result.items];
      }

      hasMore = result.page_context?.has_more_page || false;
      page++;

      if (page > 20) break;
    }

    return allItems;
  }

  /**
   * Create a new estimate
   */
  async createEstimate(data: any) {
    return this.booksFetch('estimates', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  /**
   * Fetch PDF for an estimate
   */
  async getEstimatePdf(id: string): Promise<Buffer> {
    return this.booksFetch(`estimates/${id}?accept=pdf`, {
      isBuffer: true
    }) as Promise<Buffer>;
  }
}

export const zohoBooksService = new ZohoBooksService();
export const HSN_MAPPINGS = {
  '3DP': '3926',
  ARP: '48196000',
  Ceramic: '9988130',
  Electronic: '85423100',
  LASER: '3926',
  'Metal shop': '998860',
  Textile: '998821',
  'Wood Shop': '9988130'
};

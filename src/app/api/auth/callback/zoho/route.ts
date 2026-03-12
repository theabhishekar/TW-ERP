import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');

  if (!code) {
    return NextResponse.json({ error: 'No code provided' }, { status: 400 });
  }

  const clientId = process.env.ZOHO_CLIENT_ID;
  const clientSecret = process.env.ZOHO_CLIENT_SECRET;
  const accountsUrl =
    process.env.ZOHO_ACCOUNTS_URL || 'https://accounts.zoho.in';
  const redirectUri = 'http://localhost:3001/api/auth/callback/zoho'; // Matches user screenshot

  const params = new URLSearchParams({
    code,
    client_id: clientId!,
    client_secret: clientSecret!,
    redirect_uri: redirectUri,
    grant_type: 'authorization_code'
  });

  try {
    const response = await fetch(`${accountsUrl}/oauth/v2/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString()
    });

    const data = await response.json();

    if (data.refresh_token) {
      return new NextResponse(
        `
        <html>
          <body style="font-family: sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; background: #f0f4f8;">
            <div style="background: white; padding: 2rem; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); max-width: 500px; width: 100%;">
              <h1 style="color: #2d3748; margin-top: 0;">Connection Successful!</h1>
              <p style="color: #4a5568;">Your Zoho Books account is now connected.</p>
              <div style="background: #edf2f7; padding: 1rem; border-radius: 4px; border: 1px solid #cbd5e0; margin: 1.5rem 0;">
                <p style="margin: 0; font-weight: bold;">Refresh Token:</p>
                <code style="word-break: break-all; color: #2b6cb0;">${data.refresh_token}</code>
              </div>
              <a href="/admin/quotations" style="display: block; text-align: center; background: #3182ce; color: white; padding: 0.75rem; border-radius: 4px; text-decoration: none; font-weight: bold;">Go to Quotations</a>
            </div>
          </body>
        </html>
      `,
        { headers: { 'Content-Type': 'text/html' } }
      );
    }

    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

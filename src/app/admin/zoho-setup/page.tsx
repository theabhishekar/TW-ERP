'use client';

export default function ZohoConnectPage() {
  const clientId = '1000.B36MLK7SINIZP1P09KQ9IG4XDBD2PC';
  const redirectUri = 'http://localhost:3001/api/auth/callback/zoho';
  const scopes = [
    'ZohoBooks.estimates.CREATE',
    'ZohoBooks.estimates.READ',
    'ZohoBooks.estimates.UPDATE',
    'ZohoBooks.contacts.READ',
    'ZohoBooks.items.READ',
    'ZohoBooks.settings.READ'
  ].join(',');

  const authUrl = `https://accounts.zoho.in/oauth/v2/auth?scope=${scopes}&client_id=${clientId}&state=tw-portal&response_type=code&redirect_uri=${encodeURIComponent(redirectUri)}&access_type=offline&prompt=consent`;

  return (
    <div className='flex min-h-screen flex-col items-center justify-center bg-gray-50 p-4'>
      <div className='w-full max-w-md rounded-lg bg-white p-8 shadow-md'>
        <h1 className='mb-4 text-2xl font-bold text-gray-800'>
          Zoho Books Integration Setup
        </h1>
        <p className='mb-6 text-gray-600'>
          To enable the Quotation Preparation feature, we need to authorize
          access to your Zoho Books account.
        </p>
        <a
          href={authUrl}
          className='block w-full rounded bg-blue-600 px-4 py-3 text-center font-semibold text-white transition duration-200 hover:bg-blue-700'
        >
          Connect Zoho Books
        </a>
        <div className='mt-6 text-sm text-gray-500'>
          <p>This will:</p>
          <ul className='mt-2 ml-5 list-disc space-y-1'>
            <li>Generate a Refresh Token for the portal</li>
            <li>Enable read/write for Estimates</li>
            <li>Enable read access for Items and Contacts</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

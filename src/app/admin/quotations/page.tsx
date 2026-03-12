'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, RefreshCcw, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import Link from 'next/link';

export default function QuotationsPage() {
  const [quotations, setQuotations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchQuotations = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/quotations');
      const data = await response.json();
      if (Array.isArray(data)) {
        setQuotations(data);
      }
    } catch (error) {
      console.error('Failed to fetch quotations:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuotations();
  }, []);

  const filteredQuotes = quotations.filter(
    (q) =>
      q.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.estimate_number?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className='space-y-6 p-6'>
      <div className='flex items-center justify-between'>
        <div>
          <h1 className='text-3xl font-bold tracking-tight'>Quotations</h1>
          <p className='text-muted-foreground'>
            Manage and prepare quotations for Zoho Books.
          </p>
        </div>
        <div className='flex gap-2'>
          <Button
            variant='outline'
            onClick={fetchQuotations}
            disabled={loading}
          >
            <RefreshCcw
              className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`}
            />
            Refresh
          </Button>
          <Link href='/admin/quotations/create'>
            <Button>
              <Plus className='mr-2 h-4 w-4' />
              New Quotation
            </Button>
          </Link>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className='flex max-w-sm items-center gap-2'>
            <Search className='text-muted-foreground h-4 w-4' />
            <Input
              placeholder='Search quotations...'
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className='h-9'
            />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Estimate #</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className='text-right'>Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className='py-10 text-center'>
                    Loading quotations...
                  </TableCell>
                </TableRow>
              ) : filteredQuotes.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className='text-muted-foreground py-10 text-center'
                  >
                    No quotations found. Click "New Quotation" to create one.
                  </TableCell>
                </TableRow>
              ) : (
                filteredQuotes.map((quote) => (
                  <TableRow key={quote.estimate_id}>
                    <TableCell>{quote.date}</TableCell>
                    <TableCell className='font-medium'>
                      <a
                        href={`/api/admin/quotations/${quote.estimate_id}/pdf`}
                        target='_blank'
                        rel='noopener noreferrer'
                        className='cursor-pointer text-blue-600 hover:text-blue-800 hover:underline'
                      >
                        {quote.estimate_number}
                      </a>
                    </TableCell>
                    <TableCell>{quote.customer_name}</TableCell>
                    <TableCell>
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-semibold ${
                          quote.status === 'sent'
                            ? 'bg-green-100 text-green-700'
                            : quote.status === 'draft'
                              ? 'bg-gray-100 text-gray-700'
                              : 'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {quote.status?.toUpperCase()}
                      </span>
                    </TableCell>
                    <TableCell className='text-right font-semibold'>
                      {quote.currency_symbol} {quote.total.toLocaleString()}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

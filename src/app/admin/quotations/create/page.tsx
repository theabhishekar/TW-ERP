'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import {
  Trash2,
  Plus,
  ArrowLeft,
  Loader2,
  Check,
  ChevronsUpDown,
  Search
} from 'lucide-react';
import { toast } from 'sonner';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';

const SHOP_TYPES = [
  { label: '3DP', hsn: '3926' },
  { label: 'ARP', hsn: '48196000' },
  { label: 'Ceramic', hsn: '9988130' },
  { label: 'Electronic', hsn: '85423100' },
  { label: 'LASER', hsn: '3926' },
  { label: 'Metal shop', hsn: '998860' },
  { label: 'Textile', hsn: '998821' },
  { label: 'Wood Shop', hsn: '9988130' }
];

interface LineItem {
  id: string;
  item_id: string;
  name: string;
  hsn_or_sac: string;
  quantity: number;
  rate: number;
  discount: number;
  discount_type: 'percent' | 'amount';
  tax_id: string;
  tax_name: string;
  tax_percentage: number;
  amount: number;
}

export default function CreateQuotationPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [metadata, setMetadata] = useState<any>(null);
  const [customerOpen, setCustomerOpen] = useState(false);
  const [formData, setFormData] = useState({
    customer_id: '',
    estimate_number: '',
    reference_number: '',
    date: new Date().toISOString().split('T')[0],
    expiry_date: '',
    shop_type: '',
    notes: 'This is a computer generated document',
    terms: 'Payment Due on Receipt, 100% Advance Payment.'
  });
  const [selectedContact, setSelectedContact] = useState<any>(null);

  const [lineItems, setLineItems] = useState<LineItem[]>([
    {
      id: Math.random().toString(36).substr(2, 9),
      item_id: '',
      name: '',
      hsn_or_sac: '',
      quantity: 1,
      rate: 0,
      discount: 0,
      discount_type: 'percent',
      tax_id: '',
      tax_name: 'GST (18%)',
      tax_percentage: 18,
      amount: 0
    }
  ]);

  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const res = await fetch('/api/admin/quotations/metadata');
        const data = await res.json();
        setMetadata(data);
      } catch (error) {
        console.error('Failed to fetch metadata:', error);
      }
    };
    fetchMetadata();
  }, []);

  const addLineItem = () => {
    // Inherit HSN from the last item or global shop type
    const lastHsn = lineItems[lineItems.length - 1]?.hsn_or_sac || '';
    const shopHsn =
      SHOP_TYPES.find((s) => s.label === formData.shop_type)?.hsn || '';
    const hsnToUse = shopHsn || lastHsn;

    setLineItems([
      ...lineItems,
      {
        id: Math.random().toString(36).substr(2, 9),
        item_id: '',
        name: '',
        hsn_or_sac: hsnToUse,
        quantity: 1,
        rate: 0,
        discount: 0,
        discount_type: 'percent',
        tax_id: '',
        tax_name: 'GST (18%)',
        tax_percentage: 18,
        amount: 0
      }
    ]);
  };

  const removeLineItem = (id: string) => {
    if (lineItems.length > 1) {
      setLineItems(lineItems.filter((item) => item.id !== id));
    }
  };

  const updateLineItem = (id: string, updates: Partial<LineItem>) => {
    setLineItems(
      lineItems.map((item) => {
        if (item.id === id) {
          const updated = { ...item, ...updates };
          const baseAmount = updated.quantity * updated.rate;
          const discountVal =
            updated.discount_type === 'percent'
              ? (baseAmount * (updated.discount || 0)) / 100
              : updated.discount || 0;
          updated.amount = baseAmount - discountVal;
          return updated;
        }
        return item;
      })
    );
  };

  const handleGlobalShopTypeSelect = (shopLabel: string) => {
    const shop = SHOP_TYPES.find((s) => s.label === shopLabel);
    if (shop) {
      setFormData({ ...formData, shop_type: shopLabel });
      // Apply to all current line items
      setLineItems(
        lineItems.map((item) => ({
          ...item,
          name: item.name || shopLabel,
          hsn_or_sac: shop.hsn
        }))
      );
    }
  };

  const calculateSubtotal = () =>
    lineItems.reduce((acc, item) => acc + item.amount, 0);
  const calculateTax = () =>
    lineItems.reduce(
      (acc, item) => acc + (item.amount * item.tax_percentage) / 100,
      0
    );
  const calculateTotal = () => calculateSubtotal() + calculateTax();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.customer_id) {
      toast.error('Please select a customer');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...formData,
        line_items: lineItems.map(({ id, ...rest }) => rest)
      };

      const res = await fetch('/api/admin/quotations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error('Failed to create quotation');

      toast.success('Quotation created successfully');
      router.push('/admin/quotations');
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='mx-auto min-h-screen max-w-6xl bg-white p-8 text-slate-800'>
      <div className='mb-8 flex items-center gap-4'>
        <Button
          variant='ghost'
          size='icon'
          onClick={() => router.back()}
          className='rounded-full'
        >
          <ArrowLeft className='h-5 w-5' />
        </Button>
        <h1 className='text-2xl font-semibold'>New Quote</h1>
      </div>

      <form onSubmit={handleSubmit} className='space-y-8'>
        {/* Customer Section */}
        <div className='grid grid-cols-[200px_1fr] items-start gap-4'>
          <Label className='pt-3 font-medium text-red-600'>
            Customer Name*
          </Label>
          <div className='flex gap-2'>
            <Popover open={customerOpen} onOpenChange={setCustomerOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant='outline'
                  role='combobox'
                  className='w-full justify-between border-slate-300 font-normal md:w-[400px]'
                >
                  {formData.customer_id
                    ? metadata?.contacts?.find(
                        (c: any) => c.contact_id === formData.customer_id
                      )?.company_name ||
                      metadata?.contacts?.find(
                        (c: any) => c.contact_id === formData.customer_id
                      )?.contact_name
                    : 'Select or add a customer'}
                  <ChevronsUpDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
                </Button>
              </PopoverTrigger>
              <PopoverContent className='w-[450px] p-0' align='start'>
                <Command>
                  <CommandInput placeholder='Type company name...' />
                  <CommandList className='max-h-[300px]'>
                    {!metadata ? (
                      <div className='p-4 text-center text-slate-500'>
                        Loading customers...
                      </div>
                    ) : (
                      <>
                        <CommandEmpty>No results found.</CommandEmpty>
                        <CommandGroup>
                          {metadata?.contacts?.map((c: any) => (
                            <CommandItem
                              key={c.contact_id}
                              value={`${c.company_name} ${c.contact_name}`}
                              onSelect={() => {
                                setFormData({
                                  ...formData,
                                  customer_id: c.contact_id
                                });
                                setSelectedContact(c);
                                setCustomerOpen(false);
                              }}
                            >
                              <div className='flex flex-col py-1 text-sm'>
                                <span className='font-semibold text-blue-700'>
                                  {c.company_name || 'Individual'}
                                </span>
                                <span className='text-xs text-slate-500'>
                                  {c.contact_name}
                                </span>
                              </div>
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </>
                    )}
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
            <Button
              type='button'
              size='icon'
              className='bg-teal-500 hover:bg-teal-600'
            >
              <Plus className='h-4 w-4' />
            </Button>
          </div>
        </div>

        {selectedContact && (
          <div className='grid grid-cols-1 gap-8 pl-[204px] text-sm md:grid-cols-3'>
            <div className='space-y-1'>
              <span className='text-[10px] font-medium text-slate-400 uppercase'>
                Dispatch From
              </span>
              <div className='cursor-pointer text-blue-600'>Select address</div>
            </div>
            <div className='space-y-1'>
              <span className='flex items-center gap-1 text-[10px] font-medium text-slate-400 uppercase'>
                Billing Address{' '}
                <span className='text-[8px] text-blue-500'>✎</span>
              </span>
              <div className='font-semibold text-slate-800'>
                {selectedContact.billing_address?.attention ||
                  selectedContact.company_name}
              </div>
              <div className='text-xs leading-relaxed text-slate-600'>
                {selectedContact.billing_address?.address && (
                  <div>{selectedContact.billing_address.address}</div>
                )}
                {selectedContact.billing_address?.street2 && (
                  <div>{selectedContact.billing_address.street2}</div>
                )}
                <div>
                  {selectedContact.billing_address?.city}
                  {selectedContact.billing_address?.state &&
                    `, ${selectedContact.billing_address.state}`}
                  {selectedContact.billing_address?.zip &&
                    ` - ${selectedContact.billing_address.zip}`}
                </div>
                {selectedContact.billing_address?.country && (
                  <div>{selectedContact.billing_address.country}</div>
                )}
              </div>
            </div>
            <div className='space-y-1'>
              <span className='flex items-center gap-1 text-[10px] font-medium text-slate-400 uppercase'>
                Shipping Address{' '}
                <span className='text-[8px] text-blue-500'>✎</span>
              </span>
              <div className='font-semibold text-slate-800'>
                {selectedContact.shipping_address?.attention ||
                  selectedContact.company_name}
              </div>
              <div className='text-xs leading-relaxed text-slate-600'>
                {selectedContact.shipping_address?.address && (
                  <div>{selectedContact.shipping_address.address}</div>
                )}
                {selectedContact.shipping_address?.street2 && (
                  <div>{selectedContact.shipping_address.street2}</div>
                )}
                <div>
                  {selectedContact.shipping_address?.city}
                  {selectedContact.shipping_address?.state &&
                    `, ${selectedContact.shipping_address.state}`}
                  {selectedContact.shipping_address?.zip &&
                    ` - ${selectedContact.shipping_address.zip}`}
                </div>
                {selectedContact.shipping_address?.country && (
                  <div>{selectedContact.shipping_address.country}</div>
                )}
              </div>
            </div>
          </div>
        )}

        {selectedContact && (
          <div className='space-y-4 pl-[204px]'>
            <div className='text-sm'>
              <span className='mr-2 text-slate-400'>GST Treatment:</span>
              <span className='font-medium'>
                {selectedContact.gst_treatment?.replace(/_/g, ' ') ||
                  'Not Specified'}
              </span>
              <span className='ml-2 cursor-pointer text-xs text-blue-500'>
                ✎
              </span>
            </div>
          </div>
        )}

        <hr className='border-slate-100' />

        {/* Quote Details Grid */}
        <div className='grid grid-cols-1 gap-x-12 gap-y-6 md:grid-cols-2'>
          <div className='grid grid-cols-[150px_1fr] items-center gap-4'>
            <Label className='font-medium text-red-600'>Quote#*</Label>
            <Input
              value={formData.estimate_number}
              onChange={(e) =>
                setFormData({ ...formData, estimate_number: e.target.value })
              }
              className='border-slate-300 focus:border-blue-500'
            />
          </div>

          <div className='grid grid-cols-[150px_1fr] items-center gap-4'>
            <Label className='text-slate-600'>Reference#</Label>
            <Input
              value={formData.reference_number}
              onChange={(e) =>
                setFormData({ ...formData, reference_number: e.target.value })
              }
              className='border-slate-300'
            />
          </div>

          <div className='grid grid-cols-[150px_1fr] items-center gap-4'>
            <Label className='font-medium text-red-600'>Quote Date*</Label>
            <Input
              type='date'
              value={formData.date}
              onChange={(e) =>
                setFormData({ ...formData, date: e.target.value })
              }
              className='border-slate-300'
            />
          </div>

          <div className='grid grid-cols-[150px_1fr] items-center gap-4'>
            <Label className='text-slate-600'>Expiry Date</Label>
            <Input
              type='date'
              value={formData.expiry_date}
              onChange={(e) =>
                setFormData({ ...formData, expiry_date: e.target.value })
              }
              className='border-slate-300'
            />
          </div>
        </div>

        <hr className='border-slate-100' />

        {/* Global Shop Type Selector */}
        <div className='space-y-4'>
          <div className='grid grid-cols-[150px_1fr] items-center gap-4'>
            <Label className='font-bold text-blue-600'>Shop Type*</Label>
            <Select onValueChange={handleGlobalShopTypeSelect}>
              <SelectTrigger className='w-[300px] border-2 border-blue-400'>
                <SelectValue placeholder='Select Shop Type to apply HSN' />
              </SelectTrigger>
              <SelectContent>
                {SHOP_TYPES.map((s) => (
                  <SelectItem key={s.label} value={s.label}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Item Table */}
        <div className='overflow-hidden rounded-md border border-slate-200 bg-slate-50/30'>
          <Table>
            <TableHeader className='bg-slate-100/50'>
              <TableRow className='hover:bg-transparent'>
                <TableHead className='py-4 text-[11px] font-bold tracking-wider text-slate-600 uppercase'>
                  Item Details
                </TableHead>
                <TableHead className='w-[120px] py-4 text-[11px] font-bold tracking-wider text-slate-600 uppercase'>
                  HSN/SAC
                </TableHead>
                <TableHead className='w-[80px] py-4 text-center text-[11px] font-bold tracking-wider text-slate-600 uppercase'>
                  Qty
                </TableHead>
                <TableHead className='w-[120px] py-4 text-center text-[11px] font-bold tracking-wider text-slate-600 uppercase'>
                  Rate
                </TableHead>
                <TableHead className='w-[120px] py-4 text-center text-[11px] font-bold tracking-wider text-slate-600 uppercase'>
                  Discount
                </TableHead>
                <TableHead className='w-[120px] py-4 text-center text-[11px] font-bold tracking-wider text-slate-600 uppercase'>
                  Tax
                </TableHead>
                <TableHead className='w-[120px] py-4 pr-8 text-right text-[11px] font-bold tracking-wider text-slate-600 uppercase'>
                  Amount
                </TableHead>
                <TableHead className='w-[50px]'></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {lineItems.map((item) => (
                <TableRow
                  key={item.id}
                  className='border-b-slate-100 bg-white hover:bg-white'
                >
                  <TableCell className='py-6'>
                    <Input
                      placeholder='Type or click to select an item.'
                      value={item.name}
                      onChange={(e) =>
                        updateLineItem(item.id, { name: e.target.value })
                      }
                      className='border-transparent bg-transparent transition-all hover:border-slate-300 focus:border-blue-500'
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      value={item.hsn_or_sac}
                      onChange={(e) =>
                        updateLineItem(item.id, { hsn_or_sac: e.target.value })
                      }
                      className='border-transparent text-center hover:border-slate-300'
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      type='number'
                      value={item.quantity}
                      onChange={(e) =>
                        updateLineItem(item.id, {
                          quantity: Number(e.target.value)
                        })
                      }
                      className='border-transparent text-center hover:border-slate-300'
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      type='number'
                      value={item.rate}
                      onChange={(e) =>
                        updateLineItem(item.id, {
                          rate: Number(e.target.value)
                        })
                      }
                      className='border-transparent text-center font-medium hover:border-slate-300'
                    />
                  </TableCell>
                  <TableCell>
                    <div className='flex items-center gap-1'>
                      <Input
                        type='number'
                        value={item.discount || 0}
                        onChange={(e) =>
                          updateLineItem(item.id, {
                            discount: Number(e.target.value)
                          })
                        }
                        className='w-16 border-transparent text-center hover:border-slate-300'
                      />
                      <span className='text-xs text-slate-400'>%</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Select
                      value={item.tax_name}
                      onValueChange={(v) =>
                        updateLineItem(item.id, { tax_name: v })
                      }
                    >
                      <SelectTrigger className='h-8 border-transparent bg-transparent text-xs hover:border-slate-300'>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value='GST (18%)'>GST (18%)</SelectItem>
                        <SelectItem value='VAT (5%)'>VAT (5%)</SelectItem>
                        <SelectItem value='None (0%)'>None (0%)</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className='pr-8 text-right font-semibold text-slate-700'>
                    {item.amount.toFixed(2)}
                  </TableCell>
                  <TableCell>
                    <Button
                      variant='ghost'
                      size='icon'
                      onClick={() => removeLineItem(item.id)}
                      className='h-8 w-8 text-slate-300 hover:text-red-500'
                    >
                      <Trash2 className='h-4 w-4' />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div className='flex gap-4 border-t border-slate-100 bg-white p-4'>
            <Button
              type='button'
              variant='outline'
              size='sm'
              onClick={addLineItem}
              className='border-blue-200 text-blue-600 hover:bg-blue-50'
            >
              <Plus className='mr-1 h-4 w-4' /> Add New Row
            </Button>
          </div>
        </div>

        {/* Footer Sections */}
        <div className='grid grid-cols-1 gap-12 pt-8 md:grid-cols-2'>
          <div className='space-y-8'>
            <div className='space-y-2'>
              <Label className='font-medium text-slate-600'>
                Customer Notes
              </Label>
              <Textarea
                className='min-h-[100px] border-slate-300'
                value={formData.notes}
                onChange={(e) =>
                  setFormData({ ...formData, notes: e.target.value })
                }
              />
            </div>
            <div className='space-y-2'>
              <Label className='font-medium text-slate-600'>
                Terms & Conditions
              </Label>
              <Textarea
                className='min-h-[100px] border-slate-300'
                value={formData.terms}
                onChange={(e) =>
                  setFormData({ ...formData, terms: e.target.value })
                }
              />
            </div>
          </div>

          <div className='space-y-4 rounded-lg bg-slate-50 p-8'>
            <div className='flex justify-between text-slate-600'>
              <span>Sub Total</span>
              <span className='font-semibold text-slate-800'>
                {calculateSubtotal().toFixed(2)}
              </span>
            </div>
            <div className='flex items-center justify-between py-2 text-sm'>
              <div className='flex gap-4'>
                <label className='flex items-center gap-1'>
                  <input type='radio' name='tax' checked /> TDS
                </label>
                <label className='flex items-center gap-1'>
                  <input type='radio' name='tax' /> TCS
                </label>
              </div>
              <Select disabled>
                <SelectTrigger className='h-8 w-[150px] text-xs'>
                  <SelectValue placeholder='Select a Tax' />
                </SelectTrigger>
              </Select>
              <span className='text-slate-400'>- 0.00</span>
            </div>
            <div className='flex items-center justify-between border-y border-slate-200 py-2'>
              <div className='flex items-center gap-2'>
                <Input
                  placeholder='Adjustment'
                  className='h-8 w-[120px] text-sm'
                />
                <span className='flex h-5 w-5 items-center justify-center rounded-full border border-slate-200 p-1 text-center text-xs text-slate-400'>
                  ?
                </span>
              </div>
              <Input value='0.00' className='h-8 w-[100px] text-right' />
            </div>
            <div className='flex justify-between pt-4 text-xl font-bold'>
              <span>Total ( ₹ )</span>
              <span className='text-blue-700'>
                {calculateTotal().toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {/* Submit Actions */}
        <div className='flex justify-start gap-4 border-t border-slate-100 pt-8'>
          <Button
            type='submit'
            className='h-10 bg-blue-600 px-8 shadow-sm hover:bg-blue-700'
            disabled={loading}
          >
            {loading ? <Loader2 className='mr-2 h-4 w-4 animate-spin' /> : null}
            Save as Draft
          </Button>
          <Button
            variant='outline'
            type='button'
            onClick={() => router.back()}
            className='h-10 border-slate-300 px-8'
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}

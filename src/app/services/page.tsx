// @ts-nocheck
'use client';

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { Cpu, Factory } from 'lucide-react';

export default function ServicesPage() {
  const router = useRouter();

  const services = [
    {
      id: 'fabrication',
      title: 'Fabrication & Prototyping',
      icon: Factory,
      description:
        'Access to tools and equipment for rapid prototyping, 3D printing, laser cutting, CNC machining, and more.',
      href: '/crm-intake?service=fabrication'
    },
    {
      id: 'product-development',
      title: 'Product Development',
      icon: Cpu,
      description:
        'End-to-end product development support from concept to market. Get expert guidance on design, engineering, testing, and manufacturing for your innovative solutions.',
      href: '/crm-intake?service=product-development'
    }
  ];

  return (
    <div className='container mx-auto px-4 py-10'>
      <div className='mx-auto max-w-4xl'>
        <div className='mb-10 text-center'>
          <h1 className='mb-3 text-3xl font-bold'>Choose Your Service</h1>
          <p className='text-muted-foreground'>
            Select the service that best fits your project needs
          </p>
        </div>

        <div className='grid gap-6 md:grid-cols-2'>
          {services.map((service: any) => {
            const Icon = service.icon;
            return (
              <Card
                key={service.id}
                className='cursor-pointer p-6 transition-shadow hover:shadow-lg'
                onClick={() => router.push(service.href)}
              >
                <div className='flex h-full flex-col'>
                  <div className='mb-4 flex items-center'>
                    <Icon className='text-primary mr-3 h-8 w-8' />
                    <h2 className='text-xl font-semibold'>{service.title}</h2>
                  </div>

                  <p className='text-muted-foreground mb-6 flex-grow'>
                    {service.description}
                  </p>

                  <Button
                    className='w-full'
                    onClick={(e) => {
                      e.stopPropagation();
                      router.push(service.href);
                    }}
                  >
                    Get Started
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';

export default function ProductDevelopmentFormPage() {
  return (
    <div className='container mx-auto px-4 py-10'>
      <Card className='mx-auto max-w-3xl'>
        <CardHeader>
          <CardTitle>Product Development Request</CardTitle>
          <CardDescription>
            Share your product development requirements and specifications
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className='text-muted-foreground'>
            Product development form will be implemented here with specific
            fields for:
          </p>
          <ul className='text-muted-foreground mt-4 list-inside list-disc space-y-2 text-sm'>
            <li>Product concept and objectives</li>
            <li>Target market and users</li>
            <li>Technical requirements</li>
            <li>Development phases needed</li>
            <li>Expected deliverables</li>
            <li>Budget and timeline</li>
            <li>Reference materials upload</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';

export default function FabricationFormPage() {
  return (
    <div className='container mx-auto px-4 py-10'>
      <Card className='mx-auto max-w-3xl'>
        <CardHeader>
          <CardTitle>Fabrication & Prototyping Request</CardTitle>
          <CardDescription>
            Provide details about your fabrication and prototyping requirements
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className='text-muted-foreground'>
            Fabrication form will be implemented here with specific fields for:
          </p>
          <ul className='text-muted-foreground mt-4 list-inside list-disc space-y-2 text-sm'>
            <li>Material specifications</li>
            <li>Dimensions and tolerances</li>
            <li>Quantity required</li>
            <li>Timeline expectations</li>
            <li>Budget constraints</li>
            <li>Technical drawings/CAD files upload</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

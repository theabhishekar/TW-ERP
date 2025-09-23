"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { Cpu, Factory } from "lucide-react"

export default function ServicesPage() {
  const router = useRouter()

  const services = [
    {
      id: "fabrication",
      title: "Fabrication & Prototyping",
      icon: Factory,
      description: "Access to tools and equipment for rapid prototyping, 3D printing, laser cutting, CNC machining, and more.",
      href: "/crm-intake?service=fabrication"
    },
    {
      id: "product-development",
      title: "Product Development",
      icon: Cpu,
      description: "End-to-end product development support from concept to market. Get expert guidance on design, engineering, testing, and manufacturing for your innovative solutions.",
      href: "/crm-intake?service=product-development"
    }
  ]

  return (
    <div className="container mx-auto py-10 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold mb-3">Choose Your Service</h1>
          <p className="text-muted-foreground">
            Select the service that best fits your project needs
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {services.map((service) => {
            const Icon = service.icon
            return (
              <Card
                key={service.id}
                className="p-6 hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => router.push(service.href)}
              >
                <div className="flex flex-col h-full">
                  <div className="flex items-center mb-4">
                    <Icon className="h-8 w-8 mr-3 text-primary" />
                    <h2 className="text-xl font-semibold">{service.title}</h2>
                  </div>

                  <p className="text-muted-foreground mb-6 flex-grow">
                    {service.description}
                  </p>

                  <Button
                    className="w-full"
                    onClick={(e) => {
                      e.stopPropagation()
                      router.push(service.href)
                    }}
                  >
                    Get Started
                  </Button>
                </div>
              </Card>
            )
          })}
        </div>
      </div>
    </div>
  )
}
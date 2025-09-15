import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin } from "lucide-react";
import type { Event, Category, Service } from "@shared/schema";

interface EventCardProps {
  event: Event;
  category?: Category;
  services?: Service[];
  onClick?: () => void;
}

export function EventCard({ event, category, services = [], onClick }: EventCardProps) {
  const formatPrice = (price: number) => {
    if (price === 0) return "Free";
    return `₹${(price / 100).toLocaleString()}`;
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const eventServices = services.filter(service => 
    event.serviceIds?.includes(service.id)
  );

  return (
    <Card 
      className="cursor-pointer group hover:shadow-xl transition-shadow duration-300 overflow-hidden"
      onClick={onClick}
      data-testid={`card-event-${event.id}`}
    >
      <div className="relative">
        <img 
          src={event.imageUrl || `https://via.placeholder.com/400x240?text=${encodeURIComponent(event.title)}`}
          alt={event.title}
          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
          data-testid={`img-event-${event.id}`}
        />
      </div>
      
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-2">
          {category && (
            <Badge variant="secondary" className="text-xs font-medium text-primary bg-blue-50" data-testid={`badge-category-${event.id}`}>
              {category.name}
            </Badge>
          )}
          <span className="text-sm font-bold text-secondary" data-testid={`text-price-${event.id}`}>
            {formatPrice(event.price)}
          </span>
        </div>
        
        <h3 className="text-lg font-semibold mb-2 group-hover:text-primary transition-colors" data-testid={`title-event-${event.id}`}>
          {event.title}
        </h3>
        
        <p className="text-slate-600 text-sm mb-4 line-clamp-2" data-testid={`description-event-${event.id}`}>
          {event.description}
        </p>
        
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center text-sm text-slate-500">
            <Calendar className="mr-1 h-4 w-4" />
            <span data-testid={`date-event-${event.id}`}>{formatDate(event.date)}</span>
          </div>
          <div className="flex items-center text-sm text-slate-500">
            <MapPin className="mr-1 h-4 w-4" />
            <span data-testid={`location-event-${event.id}`}>{event.location}</span>
          </div>
        </div>
        
        {eventServices.length > 0 && (
          <div className="flex flex-wrap gap-1" data-testid={`services-event-${event.id}`}>
            {eventServices.map((service) => (
              <Badge key={service.id} variant="outline" className="text-xs">
                {service.name}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

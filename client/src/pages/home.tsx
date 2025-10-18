import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { EventCard } from "@/components/event-card";
import { BookingModal } from "@/components/booking-modal";
import { Search, Filter } from "lucide-react";
import { isAuthenticated } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import type { Event, Category, Service } from "@shared/schema";

export default function Home() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [priceFilter, setPriceFilter] = useState<string>("all");
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const { toast } = useToast();

  const { data: events = [], isLoading: eventsLoading } = useQuery<Event[]>({
    queryKey: ['/api/events', selectedCategory, priceFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedCategory && selectedCategory !== 'all') params.set('categoryId', selectedCategory);
      if (priceFilter !== 'all') params.set('priceType', priceFilter);
      
      const response = await fetch(`/api/events?${params}`);
      return response.json();
    }
  });

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ['/api/categories']
  });

  const { data: services = [] } = useQuery<Service[]>({
    queryKey: ['/api/services']
  });

  const filteredEvents = events.filter(event => {
    const matchesSearch = searchTerm === "" || 
      event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesServices = selectedServices.length === 0 || 
      selectedServices.some(serviceId => event.serviceIds?.includes(serviceId));
    
    return matchesSearch && matchesServices;
  });

  const handleEventClick = (event: Event) => {
    if (!isAuthenticated()) {
      toast({
        title: "Login Required",
        description: "Please login to book events",
        variant: "destructive",
      });
      return;
    }
    
    setSelectedEvent(event);
    setShowBookingModal(true);
  };

  const handleServiceToggle = (serviceId: string, checked: boolean) => {
    if (checked) {
      setSelectedServices(prev => [...prev, serviceId]);
    } else {
      setSelectedServices(prev => prev.filter(id => id !== serviceId));
    }
  };

  return (
    
    <div className="min-h-screen bg-slate-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary to-blue-600 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6" data-testid="hero-title">
            Event Management Platform
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-blue-100" data-testid="hero-subtitle">
            Book memorable experiences and manage events effortlessly
          </p>
          
          <div className="max-w-2xl mx-auto bg-white rounded-xl p-6 shadow-xl">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <Input 
                  placeholder="Search events..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="text-slate-800"
                  data-testid="input-search-events"
                />
              </div>
              <div className="flex-1">
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="text-slate-800" data-testid="select-category">
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories.map(category => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button className="bg-accent text-white hover:bg-yellow-500" data-testid="button-search">
                <Search className="mr-2 h-4 w-4" />
                Search
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Events Grid */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Filters Sidebar */}
            <div className="lg:w-1/4">
              <div className="bg-slate-50 rounded-xl p-6 sticky top-24">
                <h3 className="text-lg font-semibold mb-4 flex items-center" data-testid="filters-title">
                  <Filter className="mr-2 h-5 w-5" />
                  Filters
                </h3>
                
                {/* Price Filter */}
                <div className="mb-6">
                  <h4 className="font-medium mb-3">Price</h4>
                  <RadioGroup value={priceFilter} onValueChange={setPriceFilter}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="all" id="all" />
                      <Label htmlFor="all" className="text-sm" data-testid="radio-price-all">All Events</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="free" id="free" />
                      <Label htmlFor="free" className="text-sm" data-testid="radio-price-free">Free Events</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="paid" id="paid" />
                      <Label htmlFor="paid" className="text-sm" data-testid="radio-price-paid">Paid Events</Label>
                    </div>
                  </RadioGroup>
                </div>
                
                {/* Services Filter */}
                {services.length > 0 && (
                  <div className="mb-6">
                    <h4 className="font-medium mb-3">Services</h4>
                    <div className="space-y-2">
                      {services.map(service => (
                        <div key={service.id} className="flex items-center space-x-2">
                          <Checkbox
                            id={service.id}
                            checked={selectedServices.includes(service.id)}
                            onCheckedChange={(checked) => handleServiceToggle(service.id, !!checked)}
                            data-testid={`checkbox-service-filter-${service.id}`}
                          />
                          <Label htmlFor={service.id} className="text-sm">
                            {service.name}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            {/* Events Grid */}
            <div className="lg:w-3/4">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold" data-testid="events-grid-title">Featured Events</h2>
                <p className="text-slate-600" data-testid="events-count">
                  {filteredEvents.length} events found
                </p>
              </div>
              
              {eventsLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="animate-pulse">
                      <div className="bg-slate-200 rounded-xl h-64"></div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6" data-testid="events-grid">
                  {filteredEvents.map(event => (
                    <EventCard
                      key={event.id}
                      event={event}
                      category={categories.find(c => c.id === event.categoryId)}
                      services={services}
                      onClick={() => handleEventClick(event)}
                    />
                  ))}
                </div>
              )}
              
              {!eventsLoading && filteredEvents.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-slate-600 text-lg" data-testid="no-events-message">
                    No events found matching your criteria.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <BookingModal
        event={selectedEvent}
        services={services}
        isOpen={showBookingModal}
        onClose={() => setShowBookingModal(false)}
      />
    </div>
  );
}

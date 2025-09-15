import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { insertBookingSchema } from "@shared/schema";
import { Calendar, MapPin, CreditCard } from "lucide-react";
import type { Event, Service } from "@shared/schema";
import type { z } from "zod";

interface BookingModalProps {
  event: Event | null;
  services: Service[];
  isOpen: boolean;
  onClose: () => void;
}

// Custom form schema that excludes computed fields (userId, eventId, totalAmount)
const bookingFormSchema = insertBookingSchema.omit({
  userId: true,
  eventId: true,
  totalAmount: true,
});

type BookingFormData = z.infer<typeof bookingFormSchema>;

export function BookingModal({ event, services, isOpen, onClose }: BookingModalProps) {
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<BookingFormData>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: {
      customerName: "",
      customerEmail: "",
      customerPhone: "",
      guestCount: 1,
      specialRequests: "",
      additionalServiceIds: [],
      status: "confirmed",
    },
  });

  const bookingMutation = useMutation({
    mutationFn: async (data: z.infer<typeof insertBookingSchema>) => {
      const res = await apiRequest("POST", "/api/bookings", data);
      return res.json();
    },
    onSuccess: (booking) => {
      toast({
        title: "Booking Confirmed! 🎉",
        description: `Your booking for "${event?.title}" has been confirmed. Booking ID: ${booking.bookingNumber}`,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/bookings'] });
      onClose();
      form.reset();
      setSelectedServices([]);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Booking failed",
        variant: "destructive",
      });
    },
  });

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

  const calculateTotal = () => {
    if (!event) return 0;
    
    const guestCount = form.getValues('guestCount') || 1;
    const basePrice = event.price * guestCount; // Per-person pricing
    const additionalServicesPrice = selectedServices.reduce((total, serviceId) => {
      const service = services.find(s => s.id === serviceId);
      return total + (service?.price || 0);
    }, 0);
    
    return basePrice + additionalServicesPrice;
  };

  const handleServiceToggle = (serviceId: string, checked: boolean) => {
    if (checked) {
      setSelectedServices(prev => [...prev, serviceId]);
    } else {
      setSelectedServices(prev => prev.filter(id => id !== serviceId));
    }
  };

  const handleSubmit = (data: BookingFormData) => {
    console.log("handleSubmit called with:", data);
    if (!event) return;
    
    // Get current user from localStorage
    const user = JSON.parse(localStorage.getItem('current_user') || '{}');
    if (!user.id) {
      toast({
        title: "Error",
        description: "Please log in to make a booking",
        variant: "destructive",
      });
      return;
    }
    
    const totalAmount = calculateTotal();
    
    if (totalAmount <= 0) {
      toast({
        title: "Error", 
        description: "Invalid booking amount",
        variant: "destructive",
      });
      return;
    }
    
    const bookingData = {
      ...data,
      userId: user.id,
      eventId: event.id,
      additionalServiceIds: selectedServices.length > 0 ? selectedServices : null,
      totalAmount,
    };
    
    bookingMutation.mutate(bookingData);
  };

  if (!event) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-screen overflow-y-auto">
        <DialogHeader>
          <DialogTitle data-testid="booking-modal-title">Book Event</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Event Details */}
          <div className="flex items-start space-x-4 p-4 bg-slate-50 rounded-lg">
            <img 
              src={event.imageUrl || `https://via.placeholder.com/120x80?text=${encodeURIComponent(event.title)}`}
              alt={event.title}
              className="w-20 h-16 object-cover rounded-lg"
              data-testid="img-booking-event"
            />
            <div className="flex-1">
              <h3 className="font-semibold text-lg" data-testid="text-booking-event-title">{event.title}</h3>
              <p className="text-slate-600 text-sm mb-2" data-testid="text-booking-event-description">{event.description}</p>
              <div className="flex items-center space-x-4 text-sm text-slate-500">
                <span className="flex items-center">
                  <Calendar className="mr-1 h-4 w-4" />
                  <span data-testid="text-booking-event-date">{formatDate(event.date)}</span>
                </span>
                <span className="flex items-center">
                  <MapPin className="mr-1 h-4 w-4" />
                  <span data-testid="text-booking-event-location">{event.location}</span>
                </span>
                <span className="font-semibold text-secondary" data-testid="text-booking-event-price">
                  {formatPrice(event.price)}
                </span>
              </div>
            </div>
          </div>

          {/* Booking Form */}
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit, (errors) => {
              console.log("Form validation errors:", errors);
              toast({
                title: "Form Error",
                description: "Please check all required fields",
                variant: "destructive",
              });
            })} className="space-y-6" data-testid="form-booking">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="customerName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter your full name" {...field} data-testid="input-customer-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="customerEmail"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email Address</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="Enter your email" {...field} data-testid="input-customer-email" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="customerPhone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number</FormLabel>
                      <FormControl>
                        <Input type="tel" placeholder="Enter your phone number" {...field} data-testid="input-customer-phone" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="guestCount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Number of Guests</FormLabel>
                      <FormControl>
                        <Input 
                          type="number"
                          placeholder="Enter number of guests"
                          min={1}
                          max={1000}
                          {...field}
                          onChange={(e) => {
                            const value = parseInt(e.target.value);
                            field.onChange(value);
                            // Force re-render to update pricing
                            setSelectedServices([...selectedServices]);
                          }}
                          data-testid="input-guest-count"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="specialRequests"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Special Requests</FormLabel>
                    <FormControl>
                      <Textarea 
                        rows={3} 
                        placeholder="Any special requirements or requests..." 
                        {...field}
                        value={field.value || ""}
                        data-testid="textarea-special-requests"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Additional Services */}
              {services.length > 0 && (
                <div>
                  <FormLabel className="text-base font-medium">Additional Services</FormLabel>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                    {services.map((service) => (
                      <div 
                        key={service.id} 
                        className="flex items-center space-x-3 p-3 border border-slate-200 rounded-lg hover:bg-slate-50"
                      >
                        <Checkbox
                          id={service.id}
                          checked={selectedServices.includes(service.id)}
                          onCheckedChange={(checked) => handleServiceToggle(service.id, !!checked)}
                          data-testid={`checkbox-service-${service.id}`}
                        />
                        <label htmlFor={service.id} className="flex-1 text-sm cursor-pointer">
                          <div className="font-medium">{service.name}</div>
                          <div className="text-slate-500">+{formatPrice(service.price)}</div>
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Booking Summary */}
              <div className="bg-slate-50 rounded-lg p-4">
                <h4 className="font-medium mb-3" data-testid="text-booking-summary">Booking Summary</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Base Event Cost (per person)</span>
                    <span data-testid="text-base-price">{formatPrice(event.price)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Guests</span>
                    <span data-testid="text-guest-count">{form.watch('guestCount') || 1}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Event Cost</span>
                    <span data-testid="text-total-event-price">{formatPrice(event.price * (form.watch('guestCount') || 1))}</span>
                  </div>
                  {selectedServices.length > 0 && (
                    <div className="flex justify-between">
                      <span>Additional Services</span>
                      <span data-testid="text-additional-services-price">
                        {formatPrice(selectedServices.reduce((total, serviceId) => {
                          const service = services.find(s => s.id === serviceId);
                          return total + (service?.price || 0);
                        }, 0))}
                      </span>
                    </div>
                  )}
                  <div className="border-t border-slate-200 pt-2 mt-2">
                    <div className="flex justify-between font-semibold">
                      <span>Total Amount</span>
                      <span className="text-secondary" data-testid="text-total-amount">
                        {formatPrice(calculateTotal())}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex space-x-4">
                <Button type="button" variant="outline" onClick={onClose} className="flex-1" data-testid="button-cancel-booking">
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={bookingMutation.isPending} 
                  className="flex-1" 
                  data-testid="button-submit-booking"
                >
                  <Calendar className="mr-2 h-4 w-4" />
                  {bookingMutation.isPending ? "Booking..." : "Book Now"}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
}

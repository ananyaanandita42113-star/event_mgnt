import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TicketModal } from "@/components/ticket-modal";
import { Calendar, MapPin, Download, X, Check, Clock, AlertCircle } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Booking, Event } from "@shared/schema";

export default function UserDashboard() {
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [showTicketModal, setShowTicketModal] = useState(false);
  const user = getCurrentUser();
  const { toast } = useToast();

  const { data: bookings = [], isLoading } = useQuery<Booking[]>({
    queryKey: ['/api/bookings']
  });

  const { data: events = [] } = useQuery<Event[]>({
    queryKey: ['/api/events']
  });

  const handleViewTicket = async (booking: Booking) => {
    const event = events.find(e => e.id === booking.eventId);
    if (event) {
      setSelectedBooking(booking);
      setSelectedEvent(event);
      setShowTicketModal(true);
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    try {
      await apiRequest('PUT', `/api/bookings/${bookingId}/status`, { status: 'cancelled' });
      toast({
        title: "Success",
        description: "Booking cancelled successfully",
      });
      window.location.reload();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to cancel booking",
        variant: "destructive",
      });
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <Check className="h-6 w-6" />;
      case 'pending':
        return <Clock className="h-6 w-6" />;
      case 'cancelled':
        return <X className="h-6 w-6" />;
      default:
        return <AlertCircle className="h-6 w-6" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'border-green-500 bg-green-50';
      case 'pending':
        return 'border-yellow-500 bg-yellow-50';
      case 'cancelled':
        return 'border-red-500 bg-red-50';
      default:
        return 'border-slate-500 bg-slate-50';
    }
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse space-y-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white rounded-xl h-32"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* User Sidebar */}
          <div className="lg:w-1/4">
            <Card className="sticky top-24">
              <CardContent className="p-6">
                <div className="flex items-center mb-6">
                  <div className="w-16 h-16 bg-gradient-to-br from-primary to-blue-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-xl" data-testid="user-initials">
                      {user?.firstName?.[0]}{user?.lastName?.[0]}
                    </span>
                  </div>
                  <div className="ml-3">
                    <p className="font-medium" data-testid="user-name">
                      {user?.firstName} {user?.lastName}
                    </p>
                    <p className="text-sm text-slate-500" data-testid="user-email">
                      {user?.email}
                    </p>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center px-3 py-2 text-primary bg-blue-50 rounded-lg">
                    <Calendar className="mr-3 h-5 w-5" />
                    My Bookings
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          
          {/* User Content */}
          <div className="lg:w-3/4">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold" data-testid="bookings-title">My Bookings</h2>
              <Badge variant="outline" data-testid="bookings-count">
                {bookings.length} booking{bookings.length !== 1 ? 's' : ''}
              </Badge>
            </div>
            
            {bookings.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <Calendar className="h-16 w-16 text-slate-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-slate-900 mb-2" data-testid="no-bookings-title">
                    No bookings yet
                  </h3>
                  <p className="text-slate-600" data-testid="no-bookings-message">
                    Start exploring events and make your first booking!
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-6">
                {bookings.map(booking => {
                  const event = events.find(e => e.id === booking.eventId);
                  if (!event) return null;
                  
                  return (
                    <Card key={booking.id} className={`border-l-4 ${getStatusColor(booking.status)}`}>
                      <CardContent className="p-6">
                        <div className="flex flex-col md:flex-row md:items-center justify-between mb-4">
                          <div className="flex items-center mb-4 md:mb-0">
                            <div className={`w-16 h-16 rounded-lg flex items-center justify-center text-white mr-4 ${
                              booking.status === 'confirmed' ? 'bg-green-500' :
                              booking.status === 'pending' ? 'bg-yellow-500' :
                              'bg-red-500'
                            }`}>
                              {getStatusIcon(booking.status)}
                            </div>
                            <div>
                              <h3 className="font-semibold text-lg" data-testid={`booking-title-${booking.id}`}>
                                {event.title}
                              </h3>
                              <p className="text-slate-600" data-testid={`booking-date-${booking.id}`}>
                                {formatDate(event.date)}
                              </p>
                              <Badge 
                                variant={booking.status === 'confirmed' ? 'default' : 'secondary'}
                                className={`capitalize ${
                                  booking.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                                  booking.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                  'bg-red-100 text-red-800'
                                }`}
                                data-testid={`booking-status-${booking.id}`}
                              >
                                {booking.status}
                              </Badge>
                            </div>
                          </div>
                          <div className="flex items-center space-x-3">
                            {booking.status === 'confirmed' && (
                              <Button 
                                onClick={() => handleViewTicket(booking)}
                                className="bg-primary text-white hover:bg-blue-600"
                                data-testid={`button-view-ticket-${booking.id}`}
                              >
                                <Download className="mr-2 h-4 w-4" />
                                View Ticket
                              </Button>
                            )}
                            {booking.status !== 'cancelled' && (
                              <Button 
                                onClick={() => handleCancelBooking(booking.id)}
                                variant="destructive"
                                data-testid={`button-cancel-${booking.id}`}
                              >
                                <X className="mr-2 h-4 w-4" />
                                Cancel
                              </Button>
                            )}
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 text-sm">
                          <div>
                            <p className="text-slate-500">Booking ID</p>
                            <p className="font-medium" data-testid={`booking-number-${booking.id}`}>
                              {booking.bookingNumber}
                            </p>
                          </div>
                          <div>
                            <p className="text-slate-500">Location</p>
                            <p className="font-medium flex items-center" data-testid={`booking-location-${booking.id}`}>
                              <MapPin className="mr-1 h-4 w-4" />
                              {event.location}
                            </p>
                          </div>
                          <div>
                            <p className="text-slate-500">Guests</p>
                            <p className="font-medium" data-testid={`booking-guests-${booking.id}`}>
                              {booking.guestCount}
                            </p>
                          </div>
                          <div>
                            <p className="text-slate-500">Amount</p>
                            <p className="font-medium" data-testid={`booking-amount-${booking.id}`}>
                              ₹{(booking.totalAmount / 100).toLocaleString()}
                            </p>
                          </div>
                          <div>
                            <p className="text-slate-500">Date & Time</p>
                            <p className="font-medium" data-testid={`booking-amount-${booking.id}`}>
                              {(booking.bookingDate )} & {(booking.bookingTime )}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <TicketModal
        booking={selectedBooking}
        event={selectedEvent}
        isOpen={showTicketModal}
        onClose={() => setShowTicketModal(false)}
      />
    </div>
  );
}

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { QrCode, Download, X } from "lucide-react";
import type { Booking, Event } from "@shared/schema";

interface TicketModalProps {
  booking: Booking | null;
  event: Event | null;
  isOpen: boolean;
  onClose: () => void;
}

export function TicketModal({ booking, event, isOpen, onClose }: TicketModalProps) {
  if (!booking || !event) return null;

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const handleDownloadPDF = () => {
    // In a real application, you would generate a PDF ticket here
    // For now, we'll just show a toast
    console.log('Downloading PDF ticket for booking:', booking.bookingNumber);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center" data-testid="ticket-modal-title">Event Ticket</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Ticket Design */}
          <div className="bg-gradient-to-br from-primary to-blue-600 text-white p-6 rounded-lg">
            <div className="text-center">
              <h3 className="font-bold text-lg mb-2" data-testid="text-ticket-event-title">{event.title}</h3>
              <p className="mb-4 opacity-90" data-testid="text-ticket-event-date">{formatDate(event.date)}</p>
              <p className="mb-4 opacity-90" data-testid="text-ticket-event-location">{event.location}</p>
              
              {/* QR Code Placeholder */}
              <div className="w-32 h-32 bg-white mx-auto rounded-lg flex items-center justify-center mb-4">
                <QrCode className="h-24 w-24 text-slate-400" data-testid="qr-code-placeholder" />
              </div>
              
              <div className="space-y-1 text-sm opacity-90">
                <p data-testid="text-ticket-booking-number">Booking ID: {booking.bookingNumber}</p>
                <p data-testid="text-ticket-customer-name">Guest: {booking.customerName}</p>
                <p data-testid="text-ticket-guest-count">Guests: {booking.guestCount}</p>
              </div>
            </div>
          </div>

          {/* Booking Details */}
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600">Status:</span>
              <span className={`font-medium capitalize ${
                booking.status === 'confirmed' ? 'text-green-600' : 
                booking.status === 'pending' ? 'text-yellow-600' : 
                'text-red-600'
              }`} data-testid="text-ticket-status">
                {booking.status}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Total Amount:</span>
              <span className="font-medium" data-testid="text-ticket-amount">
                ₹{(booking.totalAmount / 100).toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Booked On:</span>
              <span className="font-medium" data-testid="text-ticket-booked-date">
                {new Date(booking.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3">
            <Button 
              onClick={handleDownloadPDF} 
              className="flex-1 bg-primary text-white hover:bg-blue-600"
              data-testid="button-download-pdf"
            >
              <Download className="mr-2 h-4 w-4" />
              Download PDF
            </Button>
            <Button 
              onClick={onClose} 
              variant="outline" 
              className="flex-1"
              data-testid="button-close-ticket"
            >
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

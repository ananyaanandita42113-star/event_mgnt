import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { insertEventSchema, insertCategorySchema, insertServiceSchema } from "@shared/schema";
import { 
  Calendar, 
  Users, 
  DollarSign, 
  Activity, 
  Plus, 
  Edit, 
  Trash2, 
  Eye,
  Upload
} from "lucide-react";
import type { Event, Category, Service, Booking } from "@shared/schema";
import type { z } from "zod";

type EventFormData = z.infer<typeof insertEventSchema>;
type CategoryFormData = z.infer<typeof insertCategorySchema>;
type ServiceFormData = z.infer<typeof insertServiceSchema>;

export default function AdminDashboard() {
  const [selectedTab, setSelectedTab] = useState("overview");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Queries
  const { data: stats = {} } = useQuery({
    queryKey: ['/api/admin/stats']
  });

  const { data: events = [] } = useQuery<Event[]>({
    queryKey: ['/api/events']
  });

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ['/api/categories']
  });

  const { data: services = [] } = useQuery<Service[]>({
    queryKey: ['/api/services']
  });

  const { data: bookings = [] } = useQuery<Booking[]>({
    queryKey: ['/api/bookings']
  });

  // Forms
  const eventForm = useForm<EventFormData>({
    resolver: zodResolver(insertEventSchema),
    defaultValues: {
      title: "",
      description: "",
      price: 0,
      date: new Date(),
      location: "",
      categoryId: "",
      serviceIds: [],
      isActive: true,
    },
  });

  const categoryForm = useForm<CategoryFormData>({
    resolver: zodResolver(insertCategorySchema),
    defaultValues: {
      name: "",
      description: "",
    },
  });

  const serviceForm = useForm<ServiceFormData>({
    resolver: zodResolver(insertServiceSchema),
    defaultValues: {
      name: "",
      description: "",
      price: 0,
    },
  });

  // Mutations
  const createEventMutation = useMutation({
    mutationFn: async (data: EventFormData) => {
      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        if (key === 'serviceIds') {
          formData.append(key, JSON.stringify(value));
        } else if (key === 'date') {
          formData.append(key, value instanceof Date ? value.toISOString() : String(value));
        } else {
          formData.append(key, value?.toString() || '');
        }
      });
      
      const res = await apiRequest("POST", "/api/events", formData, {
        headers: undefined // Let browser set Content-Type for FormData
      });
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Event created successfully!" });
      queryClient.invalidateQueries({ queryKey: ['/api/events'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
      eventForm.reset();
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const createCategoryMutation = useMutation({
    mutationFn: async (data: CategoryFormData) => {
      const res = await apiRequest("POST", "/api/categories", data);
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Category created successfully!" });
      queryClient.invalidateQueries({ queryKey: ['/api/categories'] });
      categoryForm.reset();
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const createServiceMutation = useMutation({
    mutationFn: async (data: ServiceFormData) => {
      const res = await apiRequest("POST", "/api/services", data);
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Service created successfully!" });
      queryClient.invalidateQueries({ queryKey: ['/api/services'] });
      serviceForm.reset();
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deleteEventMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/events/${id}`);
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Event deleted successfully!" });
      queryClient.invalidateQueries({ queryKey: ['/api/events'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const formatPrice = (price: number) => {
    if (price === 0) return "Free";
    return `$${(price / 100).toLocaleString()}`;
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold" data-testid="admin-dashboard-title">Admin Dashboard</h1>
          <p className="text-slate-600" data-testid="admin-dashboard-subtitle">Manage your events, bookings, and services</p>
        </div>

        <Tabs value={selectedTab} onValueChange={setSelectedTab}>
          <TabsList className="grid w-full grid-cols-5" data-testid="admin-tabs">
            <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
            <TabsTrigger value="events" data-testid="tab-events">Events</TabsTrigger>
            <TabsTrigger value="bookings" data-testid="tab-bookings">Bookings</TabsTrigger>
            <TabsTrigger value="categories" data-testid="tab-categories">Categories</TabsTrigger>
            <TabsTrigger value="services" data-testid="tab-services">Services</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Events</CardTitle>
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="stat-total-events">
                    {(stats as any)?.totalEvents || events.length}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="stat-total-bookings">
                    {(stats as any)?.totalBookings || bookings.length}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Revenue</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="stat-revenue">
                    ${(((stats as any)?.revenue || 0) / 100).toLocaleString()}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                  <Activity className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="stat-active-users">
                    {(stats as any)?.activeUsers || 0}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Events Tab */}
          <TabsContent value="events" className="space-y-6">
            {/* Create Event Form */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center" data-testid="create-event-title">
                  <Plus className="mr-2 h-5 w-5" />
                  Create New Event
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Form {...eventForm}>
                  <form onSubmit={eventForm.handleSubmit((data) => createEventMutation.mutate(data))} className="space-y-6" data-testid="form-create-event">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <FormField
                        control={eventForm.control}
                        name="title"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Event Title</FormLabel>
                            <FormControl>
                              <Input placeholder="Enter event title" {...field} data-testid="input-event-title" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={eventForm.control}
                        name="categoryId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Category</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-event-category">
                                  <SelectValue placeholder="Select category" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {categories.map(category => (
                                  <SelectItem key={category.id} value={category.id}>
                                    {category.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={eventForm.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Description</FormLabel>
                          <FormControl>
                            <Textarea rows={4} placeholder="Enter event description" {...field} data-testid="textarea-event-description" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <FormField
                        control={eventForm.control}
                        name="price"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Price (cents)</FormLabel>
                            <FormControl>
                              <Input 
                                type="number" 
                                placeholder="0 for free" 
                                {...field}
                                onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                                data-testid="input-event-price"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={eventForm.control}
                        name="date"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Date</FormLabel>
                            <FormControl>
                              <Input 
                                type="datetime-local" 
                                {...field}
                                value={field.value instanceof Date ? new Date(field.value.getTime() - field.value.getTimezoneOffset() * 60000).toISOString().slice(0, 16) : ''}
                                onChange={(e) => field.onChange(new Date(e.target.value))}
                                data-testid="input-event-date"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={eventForm.control}
                        name="location"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Location</FormLabel>
                            <FormControl>
                              <Input placeholder="Event location" {...field} data-testid="input-event-location" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <Button type="submit" disabled={createEventMutation.isPending} data-testid="button-submit-event">
                      {createEventMutation.isPending ? "Creating..." : "Create Event"}
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>

            {/* Events List */}
            <Card>
              <CardHeader>
                <CardTitle data-testid="manage-events-title">Manage Events</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {events.map(event => {
                    const category = categories.find(c => c.id === event.categoryId);
                    return (
                      <div key={event.id} className="flex items-center justify-between p-4 border rounded-lg" data-testid={`event-row-${event.id}`}>
                        <div className="flex items-center space-x-4">
                          <img 
                            src={event.imageUrl || `https://via.placeholder.com/80x60?text=${encodeURIComponent(event.title)}`}
                            alt={event.title}
                            className="w-16 h-12 object-cover rounded"
                            data-testid={`img-event-row-${event.id}`}
                          />
                          <div>
                            <h4 className="font-medium" data-testid={`text-event-title-${event.id}`}>{event.title}</h4>
                            <p className="text-sm text-slate-500" data-testid={`text-event-location-${event.id}`}>{event.location}</p>
                            <div className="flex items-center space-x-2 mt-1">
                              {category && (
                                <Badge variant="secondary" data-testid={`badge-event-category-${event.id}`}>
                                  {category.name}
                                </Badge>
                              )}
                              <span className="text-sm text-slate-500" data-testid={`text-event-date-${event.id}`}>
                                {formatDate(event.date)}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-4">
                          <span className="font-medium" data-testid={`text-event-price-${event.id}`}>
                            {formatPrice(event.price)}
                          </span>
                          <div className="flex space-x-2">
                            <Button size="sm" variant="outline" data-testid={`button-edit-event-${event.id}`}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="destructive"
                              onClick={() => deleteEventMutation.mutate(event.id)}
                              data-testid={`button-delete-event-${event.id}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Bookings Tab */}
          <TabsContent value="bookings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle data-testid="bookings-list-title">All Bookings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {bookings.map(booking => {
                    const event = events.find(e => e.id === booking.eventId);
                    return (
                      <div key={booking.id} className="flex items-center justify-between p-4 border rounded-lg" data-testid={`booking-row-${booking.id}`}>
                        <div>
                          <h4 className="font-medium" data-testid={`text-booking-event-${booking.id}`}>
                            {event?.title || 'Unknown Event'}
                          </h4>
                          <p className="text-sm text-slate-500" data-testid={`text-booking-customer-${booking.id}`}>
                            {booking.customerName} • {booking.customerEmail}
                          </p>
                          <p className="text-sm text-slate-500" data-testid={`text-booking-number-${booking.id}`}>
                            {booking.bookingNumber}
                          </p>
                        </div>
                        <div className="text-right">
                          <Badge 
                            variant={booking.status === 'confirmed' ? 'default' : 'secondary'}
                            data-testid={`badge-booking-status-${booking.id}`}
                          >
                            {booking.status}
                          </Badge>
                          <p className="text-sm font-medium mt-1" data-testid={`text-booking-amount-${booking.id}`}>
                            ${(booking.totalAmount / 100).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Categories Tab */}
          <TabsContent value="categories" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle data-testid="create-category-title">Create Category</CardTitle>
              </CardHeader>
              <CardContent>
                <Form {...categoryForm}>
                  <form onSubmit={categoryForm.handleSubmit((data) => createCategoryMutation.mutate(data))} className="space-y-4" data-testid="form-create-category">
                    <FormField
                      control={categoryForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Category Name</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter category name" {...field} data-testid="input-category-name" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={categoryForm.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Description</FormLabel>
                          <FormControl>
                            <Textarea placeholder="Enter category description" {...field} value={field.value || ""} data-testid="textarea-category-description" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <Button type="submit" disabled={createCategoryMutation.isPending} data-testid="button-submit-category">
                      {createCategoryMutation.isPending ? "Creating..." : "Create Category"}
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle data-testid="categories-list-title">Existing Categories</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {categories.map(category => (
                    <div key={category.id} className="flex items-center justify-between p-3 border rounded" data-testid={`category-row-${category.id}`}>
                      <div>
                        <h4 className="font-medium" data-testid={`text-category-name-${category.id}`}>{category.name}</h4>
                        <p className="text-sm text-slate-500" data-testid={`text-category-description-${category.id}`}>{category.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Services Tab */}
          <TabsContent value="services" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle data-testid="create-service-title">Create Service</CardTitle>
              </CardHeader>
              <CardContent>
                <Form {...serviceForm}>
                  <form onSubmit={serviceForm.handleSubmit((data) => createServiceMutation.mutate(data))} className="space-y-4" data-testid="form-create-service">
                    <FormField
                      control={serviceForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Service Name</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter service name" {...field} data-testid="input-service-name" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={serviceForm.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Description</FormLabel>
                          <FormControl>
                            <Textarea placeholder="Enter service description" {...field} value={field.value || ""} data-testid="textarea-service-description" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={serviceForm.control}
                      name="price"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Price (cents)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              placeholder="Price in cents" 
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                              data-testid="input-service-price"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <Button type="submit" disabled={createServiceMutation.isPending} data-testid="button-submit-service">
                      {createServiceMutation.isPending ? "Creating..." : "Create Service"}
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle data-testid="services-list-title">Existing Services</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {services.map(service => (
                    <div key={service.id} className="flex items-center justify-between p-3 border rounded" data-testid={`service-row-${service.id}`}>
                      <div>
                        <h4 className="font-medium" data-testid={`text-service-name-${service.id}`}>{service.name}</h4>
                        <p className="text-sm text-slate-500" data-testid={`text-service-description-${service.id}`}>{service.description}</p>
                      </div>
                      <span className="font-medium" data-testid={`text-service-price-${service.id}`}>
                        {formatPrice(service.price)}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

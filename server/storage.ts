import { 
  type User, 
  type InsertUser, 
  type Category, 
  type InsertCategory,
  type Service,
  type InsertService,
  type Event,
  type InsertEvent,
  type Booking,
  type InsertBooking
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Categories
  getCategories(): Promise<Category[]>;
  createCategory(category: InsertCategory): Promise<Category>;
  deleteCategory(id: string): Promise<boolean>;
  
  // Services
  getServices(): Promise<Service[]>;
  createService(service: InsertService): Promise<Service>;
  deleteService(id: string): Promise<boolean>;
  
  // Events
  getEvents(filters?: { categoryId?: string; priceType?: 'free' | 'paid' }): Promise<Event[]>;
  getEvent(id: string): Promise<Event | undefined>;
  createEvent(event: InsertEvent): Promise<Event>;
  updateEvent(id: string, event: Partial<InsertEvent>): Promise<Event | undefined>;
  deleteEvent(id: string): Promise<boolean>;
  
  // Bookings
  getBookings(userId?: string): Promise<Booking[]>;
  getBooking(id: string): Promise<Booking | undefined>;
  createBooking(booking: InsertBooking): Promise<Booking>;
  updateBookingStatus(id: string, status: string): Promise<Booking | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private categories: Map<string, Category> = new Map();
  private services: Map<string, Service> = new Map();
  private events: Map<string, Event> = new Map();
  private bookings: Map<string, Booking> = new Map();

  constructor() {
    this.seedData();
  }

  private seedData() {
    // Create default admin user
    const adminId = randomUUID();
    const admin: User = {
      id: adminId,
      email: "admin@eventhub.com",
      password: "$2a$10$8K1p/a0dUrziV8QQeN1Mv.NXPsGfvqoIPTmjgVhm.GsPpQOqMfB5O", // password: admin123
      firstName: "Admin",
      lastName: "User",
      role: "admin",
      createdAt: new Date(),
    };
    this.users.set(adminId, admin);

    // Create sample categories
    const weddingCat: Category = {
      id: randomUUID(),
      name: "Weddings",
      description: "Wedding ceremonies and receptions",
      createdAt: new Date(),
    };
    const corporateCat: Category = {
      id: randomUUID(),
      name: "Corporate Events",
      description: "Business meetings, conferences, and corporate gatherings",
      createdAt: new Date(),
    };
    const birthdayCat: Category = {
      id: randomUUID(),
      name: "Birthday Parties",
      description: "Birthday celebrations for all ages",
      createdAt: new Date(),
    };

    this.categories.set(weddingCat.id, weddingCat);
    this.categories.set(corporateCat.id, corporateCat);
    this.categories.set(birthdayCat.id, birthdayCat);

    // Create sample services
    const catering: Service = {
      id: randomUUID(),
      name: "Premium Catering",
      description: "Full-service catering with professional staff",
      price: 50000, // $500 in cents
      createdAt: new Date(),
    };
    const photography: Service = {
      id: randomUUID(),
      name: "Professional Photography",
      description: "Professional event photography and videography",
      price: 80000, // $800 in cents
      createdAt: new Date(),
    };
    const decoration: Service = {
      id: randomUUID(),
      name: "Event Decoration",
      description: "Complete venue decoration and setup",
      price: 30000, // $300 in cents
      createdAt: new Date(),
    };

    this.services.set(catering.id, catering);
    this.services.set(photography.id, photography);
    this.services.set(decoration.id, decoration);

    // Create sample events
    const weddingEvent: Event = {
      id: randomUUID(),
      title: "Elegant Wedding Package",
      description: "Complete wedding planning with catering, decoration, and photography services for your perfect day.",
      price: 250000, // $2500 in cents
      date: new Date("2024-12-15"),
      location: "New York",
      imageUrl: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=240",
      categoryId: weddingCat.id,
      serviceIds: [catering.id, photography.id, decoration.id],
      isActive: true,
      createdAt: new Date(),
    };

    const conferenceEvent: Event = {
      id: randomUUID(),
      title: "Tech Conference 2024",
      description: "Professional conference venue with state-of-the-art AV equipment and catering services.",
      price: 120000, // $1200 in cents
      date: new Date("2024-01-20"),
      location: "San Francisco",
      imageUrl: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=240",
      categoryId: corporateCat.id,
      serviceIds: [catering.id],
      isActive: true,
      createdAt: new Date(),
    };

    const birthdayEvent: Event = {
      id: randomUUID(),
      title: "Kids Birthday Party",
      description: "Fun-filled birthday celebration with entertainment, decorations, and party favors included.",
      price: 0, // Free event
      date: new Date("2024-02-10"),
      location: "Los Angeles",
      imageUrl: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=240",
      categoryId: birthdayCat.id,
      serviceIds: [decoration.id],
      isActive: true,
      createdAt: new Date(),
    };

    this.events.set(weddingEvent.id, weddingEvent);
    this.events.set(conferenceEvent.id, conferenceEvent);
    this.events.set(birthdayEvent.id, birthdayEvent);
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      ...insertUser,
      id,
      role: insertUser.role || "user",
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  // Categories
  async getCategories(): Promise<Category[]> {
    return Array.from(this.categories.values());
  }

  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const id = randomUUID();
    const category: Category = {
      ...insertCategory,
      id,
      description: insertCategory.description || null,
      createdAt: new Date(),
    };
    this.categories.set(id, category);
    return category;
  }

  async deleteCategory(id: string): Promise<boolean> {
    return this.categories.delete(id);
  }

  // Services
  async getServices(): Promise<Service[]> {
    return Array.from(this.services.values());
  }

  async createService(insertService: InsertService): Promise<Service> {
    const id = randomUUID();
    const service: Service = {
      ...insertService,
      id,
      description: insertService.description || null,
      price: insertService.price || 0,
      createdAt: new Date(),
    };
    this.services.set(id, service);
    return service;
  }

  async deleteService(id: string): Promise<boolean> {
    return this.services.delete(id);
  }

  // Events
  async getEvents(filters?: { categoryId?: string; priceType?: 'free' | 'paid' }): Promise<Event[]> {
    let events = Array.from(this.events.values()).filter(event => event.isActive);
    
    if (filters?.categoryId) {
      events = events.filter(event => event.categoryId === filters.categoryId);
    }
    
    if (filters?.priceType === 'free') {
      events = events.filter(event => event.price === 0);
    } else if (filters?.priceType === 'paid') {
      events = events.filter(event => event.price > 0);
    }
    
    return events.sort((a, b) => a.date.getTime() - b.date.getTime());
  }

  async getEvent(id: string): Promise<Event | undefined> {
    return this.events.get(id);
  }

  async createEvent(insertEvent: InsertEvent): Promise<Event> {
    const id = randomUUID();
    const event: Event = {
      ...insertEvent,
      id,
      price: insertEvent.price || 0,
      categoryId: insertEvent.categoryId || null,
      imageUrl: insertEvent.imageUrl || null,
      serviceIds: insertEvent.serviceIds || null,
      isActive: insertEvent.isActive !== undefined ? insertEvent.isActive : true,
      createdAt: new Date(),
    };
    this.events.set(id, event);
    return event;
  }

  async updateEvent(id: string, updates: Partial<InsertEvent>): Promise<Event | undefined> {
    const event = this.events.get(id);
    if (!event) return undefined;
    
    const updatedEvent: Event = {
      ...event,
      ...updates,
    };
    this.events.set(id, updatedEvent);
    return updatedEvent;
  }

  async deleteEvent(id: string): Promise<boolean> {
    return this.events.delete(id);
  }

  // Bookings
  async getBookings(userId?: string): Promise<Booking[]> {
    let bookings = Array.from(this.bookings.values());
    
    if (userId) {
      bookings = bookings.filter(booking => booking.userId === userId);
    }
    
    return bookings.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async getBooking(id: string): Promise<Booking | undefined> {
    return this.bookings.get(id);
  }

  async createBooking(insertBooking: InsertBooking): Promise<Booking> {
    const id = randomUUID();
    const bookingNumber = `EVT-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
    
    const booking: Booking = {
      ...insertBooking,
      id,
      bookingNumber,
      status: insertBooking.status || "confirmed",
      specialRequests: insertBooking.specialRequests || null,
      additionalServiceIds: insertBooking.additionalServiceIds || null,
      createdAt: new Date(),
    };
    this.bookings.set(id, booking);
    return booking;
  }

  async updateBookingStatus(id: string, status: string): Promise<Booking | undefined> {
    const booking = this.bookings.get(id);
    if (!booking) return undefined;
    
    const updatedBooking: Booking = {
      ...booking,
      status,
    };
    this.bookings.set(id, updatedBooking);
    return updatedBooking;
  }
}

export const storage = new MemStorage();

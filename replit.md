# Overview

EventHub is a full-stack event management and booking platform built with React, Express.js, and PostgreSQL. The application enables users to browse events, make bookings, and provides admin functionality for managing events, categories, and services. It features a clean, modern UI built with shadcn/ui components and Tailwind CSS.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript, built using Vite
- **UI Library**: shadcn/ui components with Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens and CSS variables
- **State Management**: TanStack React Query for server state management
- **Routing**: Wouter for client-side routing
- **Form Handling**: React Hook Form with Zod validation
- **Authentication**: JWT-based with localStorage persistence

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Authentication**: JWT tokens with bcrypt for password hashing
- **File Uploads**: Multer middleware for image handling
- **API Design**: RESTful endpoints with proper error handling
- **Development**: Hot reloading with Vite integration

## Database Schema
- **Users**: Authentication and role management (user/admin)
- **Categories**: Event categorization system
- **Services**: Additional services that can be added to events
- **Events**: Core event entities with pricing, location, and scheduling
- **Bookings**: User reservations with status tracking and payment amounts

## Authentication & Authorization
- **JWT Strategy**: Stateless authentication with bearer tokens
- **Role-based Access**: User and admin role distinction
- **Protected Routes**: Client-side route protection based on authentication status
- **Password Security**: bcrypt hashing for secure password storage

## Data Flow
- **Client-Server Communication**: RESTful API with JSON payloads
- **State Synchronization**: React Query for caching and synchronization
- **Form Validation**: Shared Zod schemas between client and server
- **Error Handling**: Centralized error responses with toast notifications

# External Dependencies

## Database
- **Neon Database**: PostgreSQL-compatible serverless database
- **Connection**: @neondatabase/serverless driver for edge compatibility

## UI Components
- **Radix UI**: Accessible, unstyled UI primitives
- **Lucide React**: Icon library for consistent iconography
- **Tailwind CSS**: Utility-first CSS framework

## Development Tools
- **Vite**: Build tool and development server
- **TypeScript**: Type safety across the entire stack
- **ESBuild**: Fast bundling for production builds
- **Drizzle Kit**: Database migrations and schema management

## Authentication & Security
- **JSON Web Tokens**: Stateless authentication tokens
- **bcryptjs**: Password hashing and verification
- **Multer**: File upload handling with security constraints

## State Management
- **TanStack React Query**: Server state management and caching
- **React Hook Form**: Form state and validation
- **Zod**: Runtime type validation and schema definition
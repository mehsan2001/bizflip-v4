# Overview

BizFlip is a comprehensive business and franchise marketplace platform designed for Pakistan, connecting buyers and sellers of businesses and franchise opportunities. The application serves as a modern digital platform for business transactions, featuring role-based access for buyers, sellers, and administrators. The platform supports both traditional business sales and franchise opportunities, with features like listing management, interest tracking, payment verification, and secure document handling.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development
- **Build Tool**: Vite for fast development and optimized production builds
- **Routing**: Wouter for lightweight client-side routing
- **UI Framework**: Radix UI primitives with Tailwind CSS following shadcn/ui design system
- **State Management**: TanStack Query (React Query) for server state and data fetching
- **Form Handling**: React Hook Form with Zod validation for type-safe form management
- **Styling**: Tailwind CSS with CSS variables for consistent theming and responsive design

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules for modern JavaScript features
- **API Design**: RESTful API with centralized route handling and middleware
- **File Uploads**: Multer middleware for handling multipart form data and file processing
- **Development**: Hot reload integration with Vite for seamless full-stack development

## Database Layer
- **ORM**: Drizzle ORM for type-safe database operations and schema management
- **Database**: PostgreSQL with Neon Database as the serverless provider
- **Schema Management**: Drizzle Kit for migrations and database schema evolution
- **Data Structure**: Comprehensive relational schema supporting users, listings, interests, payments, and notifications

## Authentication & Security
- **Primary Authentication**: Firebase Authentication for user management and session handling
- **Authorization**: Role-based access control supporting buyer, seller, and admin roles
- **Local Authentication**: PIN-based system tailored for Pakistani market preferences
- **Session Management**: Firebase Auth state persistence with automatic token refresh

## File Storage & Media
- **Storage Service**: Firebase Storage for secure file uploads and management
- **File Organization**: Structured folder hierarchy organized by user and listing types
- **Supported Files**: Business images, financial documents, payment proofs, and legal documents
- **Security**: Access control and file validation with size and type restrictions

## Development Architecture
- **Project Structure**: Monorepo with organized client, server, and shared directories
- **Type Sharing**: Shared TypeScript definitions between frontend and backend
- **Build Process**: Vite for frontend bundling, esbuild for backend production builds
- **Development Tools**: Hot reload, TypeScript checking, and automated dependency management

# External Dependencies

## Core Services
- **Firebase Suite**: Authentication, Firestore database, and Cloud Storage for user management and file handling
- **Neon Database**: Serverless PostgreSQL for production data storage with automatic scaling
- **Drizzle ORM**: Type-safe database operations and schema management

## Development Tools
- **Vite**: Frontend build tool and development server with hot module replacement
- **React Query**: Server state management and caching for efficient data fetching
- **Radix UI**: Accessible component primitives for consistent user interface

## Utilities & Libraries
- **Zod**: Runtime type validation for forms and API data
- **Tailwind CSS**: Utility-first CSS framework for responsive design
- **Wouter**: Minimalist routing library for React applications
- **Multer**: File upload middleware for Express.js backend
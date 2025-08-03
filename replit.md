# لوحة تحكم إدارة الدوري السعودي

## Overview

A comprehensive sports management dashboard for the Saudi Pro League (Roshn Saudi League). The application provides a complete administrative interface for managing sports content including news, teams, players, matches, transfers, and more. Built as a full-stack web application with a focus on Arabic language support and professional sports content management.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern component patterns
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Framework**: Radix UI components with shadcn/ui for consistent, accessible design system
- **Styling**: Tailwind CSS with CSS custom properties for theming
- **Form Handling**: React Hook Form with Zod validation for robust form management
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js for RESTful API endpoints
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Authentication**: Replit Auth integration with session-based authentication
- **Session Storage**: PostgreSQL-backed sessions using connect-pg-simple
- **File Handling**: Support for image and video uploads (configured for Cloudinary integration)
- **API Design**: RESTful endpoints with proper HTTP status codes and error handling

### Database Schema Design
- **Users**: Role-based access control (admin/editor) with Replit Auth integration
- **Content Management**: Teams, players, matches, articles, transfers with relational integrity
- **Event Tracking**: Match events (goals, cards, substitutions) with timestamps
- **Settings**: Site configuration and customization options
- **Analytics**: Performance tracking and statistics

### Authentication & Authorization
- **Provider**: Replit OpenID Connect for secure user authentication
- **Session Management**: PostgreSQL-backed sessions with configurable TTL
- **Role-Based Access**: Admin and editor roles with different permission levels
- **Security**: JWT tokens, secure session cookies, and CSRF protection

### Internationalization
- **Primary Language**: Arabic (RTL support)
- **Secondary Language**: English support in database schema
- **UI Direction**: Right-to-left layout with proper Arabic text handling

### API Structure
- RESTful endpoints following REST conventions
- Consistent error handling and response formatting
- Query parameter support for filtering and pagination
- Proper HTTP status codes and error messages
- Input validation using Zod schemas

## External Dependencies

### Database & ORM
- **PostgreSQL**: Primary database with Neon serverless hosting
- **Drizzle ORM**: Type-safe database operations with schema migrations
- **Drizzle Kit**: Database migration and schema management tools

### Authentication Services
- **Replit Auth**: OpenID Connect provider for user authentication
- **Passport.js**: Authentication middleware for Express.js

### UI & Design System
- **Radix UI**: Headless, accessible component primitives
- **shadcn/ui**: Pre-built component library based on Radix UI
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Consistent icon library

### Development Tools
- **TypeScript**: Type safety across frontend and backend
- **Vite**: Fast build tool with HMR support
- **ESBuild**: Fast JavaScript bundler for production builds
- **TanStack Query**: Server state management and caching

### Content Management
- **Rich Text Editor**: Custom implementation for Arabic content
- **Image Upload**: Prepared for Cloudinary integration
- **Form Validation**: Zod for runtime type checking and validation

### Session & State Management
- **Express Session**: Server-side session management
- **Connect PG Simple**: PostgreSQL session store
- **React Query**: Client-side cache and server state management
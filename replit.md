# Pakistan Investment Portal

## Overview

This is a full-stack investment platform built for Pakistan, designed to connect investors with investment opportunities across various sectors. The application serves as a government-backed portal showcasing investment projects in Property Development, Information Technology, Agriculture, Energy, and Textile sectors. Users can browse projects by sector, view detailed project information, add new investment projects, and access analytics dashboards.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript, using Vite for build tooling and development server
- **UI Library**: Shadcn/ui components built on Radix UI primitives for accessibility and consistency
- **Styling**: Tailwind CSS with custom Pakistani theme colors (pak-green variants) and CSS variables for theming
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Forms**: React Hook Form with Zod validation for type-safe form handling
- **Charts**: Recharts for data visualization (pie charts, line charts for investment analytics)

### Backend Architecture  
- **Framework**: Express.js with TypeScript running on Node.js
- **API Design**: RESTful API with JSON responses for CRUD operations on projects and investments
- **Development Setup**: Vite middleware integration for seamless full-stack development
- **Error Handling**: Centralized error handling middleware with proper HTTP status codes
- **Request Logging**: Custom middleware for API request/response logging

### Data Storage Solutions
- **ORM**: Drizzle ORM for type-safe database operations and schema management
- **Database**: PostgreSQL (configured via Neon serverless) with connection pooling
- **Schema**: Two main entities - Projects and Investments with proper relationships
- **Migrations**: Drizzle Kit for database schema migrations and version control
- **Development**: In-memory storage implementation for development/testing with sample data

### Authentication and Authorization
- **Session Management**: Express sessions with PostgreSQL session store (connect-pg-simple)
- **Security**: Basic session-based authentication setup (implementation details not fully visible in current codebase)

### External Dependencies
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **Development Tools**: Replit integration for cloud development environment
- **Font Services**: Google Fonts (Inter, DM Sans, Fira Code, Geist Mono)
- **Build Tools**: ESBuild for production bundling
- **Development Experience**: Runtime error overlays and cartographer for enhanced debugging

The architecture follows a modern full-stack TypeScript pattern with strong type safety throughout, proper separation of concerns, and a focus on developer experience with hot reloading and integrated tooling.
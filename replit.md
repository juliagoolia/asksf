# AskSF

## Overview

AskSF is a community-driven question and answer platform specifically designed for San Francisco residents. The application allows users to post questions about their neighborhoods, upvote interesting questions, and discover trending topics across the city. Built as a "Slido-for-neighborhoods" concept, it enables anonymous participation while maintaining community engagement through voting and real-time updates.

The platform features a modern React-based frontend with a Node.js/Express backend, using PostgreSQL for data persistence and implementing real-time features for live question feeds and trending topic visualization.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Framework**: Radix UI primitives with Tailwind CSS for styling
- **Form Handling**: React Hook Form with Zod validation
- **Build Tool**: Vite for fast development and optimized production builds

The frontend follows a component-based architecture with clear separation between UI components, pages, and business logic. Custom hooks manage session state and API interactions, while the query client handles caching and background refetching for real-time updates.

### Backend Architecture  
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful endpoints under `/api/*` routes
- **Session Management**: Cookie-based anonymous sessions with HTTP-only cookies
- **Rate Limiting**: Custom rate limiter implementation for posting and voting actions
- **Content Filtering**: Basic profanity filtering and PII removal utilities

The backend implements a clean separation between route handlers, business logic, and data access layers. The storage interface allows for easy swapping between different persistence implementations.

### Data Storage
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Schema**: Three main entities - Questions, Votes, and Sessions
- **Migrations**: Drizzle Kit for schema management and migrations
- **Connection**: Neon Database serverless PostgreSQL for production deployment

The data model supports anonymous voting through session-based identification, with built-in fields for content moderation (reports, status flags) and community engagement metrics (scores, timestamps).

### Key Features
- **Real-time Updates**: Questions feed refreshes automatically to show live vote counts and new submissions
- **Word Cloud Generation**: Dynamic visualization of trending topics extracted from question content
- **Neighborhood Filtering**: Location-based question organization using predefined SF neighborhood list
- **Anonymous Voting**: Session-based voting system without user accounts
- **Rate Limiting**: Built-in rate limiting for posting and voting actions
- **Embeddable Components**: Standalone word cloud view for iframe embedding

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL database connection for serverless environments
- **drizzle-orm**: Type-safe ORM for database operations and schema management
- **@tanstack/react-query**: Server state management and caching solution
- **@radix-ui/react-***: Comprehensive set of accessible UI primitives
- **react-hook-form**: Performant form handling with minimal re-renders
- **zod**: Runtime type validation and schema definition

### Development Tools
- **Vite**: Build tool and development server with HMR support
- **TypeScript**: Static type checking for improved developer experience
- **Tailwind CSS**: Utility-first CSS framework for rapid UI development
- **@replit/vite-plugin-***: Replit-specific development tools and debugging support

### Content Processing
- **date-fns**: Date manipulation and formatting utilities
- **class-variance-authority**: Type-safe CSS class composition utility
- **clsx**: Conditional CSS class concatenation helper

The application uses cookie-based session management for anonymous users, implements custom similarity detection algorithms for duplicate question prevention, and provides real-time updates through strategic query invalidation and polling strategies.
# Overview

This is a Stremio proxy server application that aggregates streaming content from multiple Stremio addons. The system provides a web dashboard for managing addons, monitoring system performance, and configuring server settings. It acts as a middleware layer that queries various Stremio addons for streaming links and subtitles, presenting them through a unified API and management interface.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client application is built with React and TypeScript using Vite as the build tool. It features a modern component-based architecture with shadcn/ui components for the user interface. The application uses Wouter for client-side routing and TanStack Query for server state management. The UI follows a dark theme design system with a sidebar navigation layout.

Key frontend decisions:
- **React with TypeScript**: Chosen for type safety and component reusability
- **Vite**: Fast development server and optimized builds
- **shadcn/ui**: Provides accessible, customizable UI components
- **TanStack Query**: Handles server state, caching, and synchronization
- **Wouter**: Lightweight routing solution for SPA navigation

## Backend Architecture
The server is built with Express.js and follows a RESTful API design. It implements a proxy pattern to aggregate data from multiple Stremio addons, providing endpoints for streams and subtitles. The application uses an in-memory storage system for managing addons, settings, and request tracking.

Key backend decisions:
- **Express.js**: Simple, flexible web framework for Node.js
- **In-memory storage**: Fast access for addon management and settings (suitable for single-instance deployment)
- **Proxy pattern**: Abstracts complexity of multiple addon integrations
- **Request tracking**: Monitors performance and provides analytics

## Data Storage
The application is designed to work with PostgreSQL using Drizzle ORM for database operations. The schema includes tables for addons, settings, and request tracking. Currently implemented with an in-memory storage layer that can be easily replaced with the database implementation.

Key storage decisions:
- **Drizzle ORM**: Type-safe database operations with good TypeScript integration
- **PostgreSQL**: Reliable relational database for structured data
- **Shared schema**: Common data types between frontend and backend

## Authentication and Authorization
The current implementation does not include authentication mechanisms, operating as a local server application. CORS configuration is managed through settings to control access origins.

## External Service Integrations
The system integrates with Stremio addons through HTTP requests to their manifest and stream endpoints. Each addon is managed independently with status tracking and error handling.

Key integration decisions:
- **HTTP-based addon communication**: Standard Stremio addon protocol
- **Concurrent requests**: Parallel querying of multiple addons for faster response times
- **Error isolation**: Individual addon failures don't affect the entire system
- **Timeout management**: Configurable request timeouts to prevent hanging requests

The architecture supports horizontal scaling through the addon system and provides monitoring capabilities through the dashboard interface.
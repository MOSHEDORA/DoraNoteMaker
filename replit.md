# Overview

This is a full-stack AI-powered note-taking application called "NoteGenius" that processes content from multiple sources (YouTube videos, websites, and PDFs) and generates structured, intelligent notes using AI. The application extracts content from various sources, processes it through AI to create summaries, key points, concepts, and actionable next steps, then stores and displays the results in a user-friendly interface.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for build tooling
- **UI Library**: Shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling
- **State Management**: TanStack Query (React Query) for server state management and API caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation for type-safe form management
- **File Uploads**: React Dropzone for drag-and-drop PDF file uploads

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Database ORM**: Drizzle ORM with PostgreSQL dialect for type-safe database operations
- **File Processing**: Multer middleware for handling PDF file uploads with size limits and validation
- **Content Processing Services**: Modular service architecture for extracting content from different sources (YouTube, websites, PDFs)

## Database Design
- **Primary Entity**: Notes table with structured JSON fields for flexible content storage
- **Schema Fields**: 
  - Metadata: id, title, sourceType, sourceUrl, createdAt
  - Content: structured JSON for note content, key points, summary, concepts, next steps, and statistics
  - Types: Strong TypeScript typing with Zod schemas for validation

## AI Integration
- **Provider**: OpenRouter API (with OpenAI fallback) for accessing multiple AI models
- **Processing**: Structured prompt engineering to generate consistent note formats with title, key points, summary, concepts, next steps, and complexity analysis
- **Content Analysis**: AI processes extracted content to determine reading time, complexity level, and educational value

## Content Extraction Services
- **YouTube**: Video transcript extraction (currently mocked, requires YouTube API integration)
- **Website Scraping**: Cheerio-based HTML parsing with content area detection and cleanup
- **PDF Processing**: File upload handling with text extraction capabilities (requires pdf-parse library)
- **Validation**: Zod schemas for input validation across all content types

## Development Environment
- **Build System**: Vite with React plugin and TypeScript support
- **Development Tools**: TSX for TypeScript execution, Drizzle Kit for database migrations
- **Code Quality**: Strict TypeScript configuration with path mapping for clean imports
- **Styling**: Tailwind CSS with custom design system and CSS variables for theming

# External Dependencies

## Database
- **PostgreSQL**: Primary database with connection pooling via node-postgres
- **Neon Database**: Serverless PostgreSQL provider (based on @neondatabase/serverless dependency)

## AI Services
- **OpenRouter API**: Multi-model AI access for content processing and note generation
- **OpenAI API**: Fallback option for AI processing capabilities

## Content Processing
- **Cheerio**: Server-side HTML parsing and manipulation for website content extraction
- **Multer**: Express middleware for handling multipart/form-data file uploads
- **YouTube Data API**: Required for production YouTube transcript extraction (currently mocked)
- **PDF Processing Library**: Requires pdf-parse or similar for production PDF text extraction

## UI and Styling
- **Radix UI**: Accessible component primitives for complex UI patterns
- **Tailwind CSS**: Utility-first CSS framework with custom configuration
- **Lucide React**: Icon library for consistent iconography
- **React Dropzone**: File upload interface with drag-and-drop support

## Development and Build Tools
- **Vite**: Fast build tool with HMR and optimized bundling
- **ESBuild**: Fast JavaScript bundler for production builds
- **PostCSS**: CSS processing with Tailwind CSS and Autoprefixer plugins
- **TypeScript**: Static type checking with strict configuration
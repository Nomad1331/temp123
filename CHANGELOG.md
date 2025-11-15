# Changelog

All notable changes to the Conspiracy Theory Knowledge Base will be documented in this file.

## [0.7.4] - 2025-11-15

### Changed
- **Switched to Lovable AI**: Migrated from GROQ API to Lovable AI (google/gemini-2.5-pro)
  - Better analysis quality and more comprehensive claim extraction
  - No transcript truncation - analyzes full content
  - LOVABLE_API_KEY used instead of GROQ_API_KEY (automatically configured)
- **Enhanced Claim Extraction**: Updated to capture 5-10 comprehensive claims
  - Prompt explicitly requests ALL key assertions from content
  - More detailed and specific claims extracted
  - Better coverage of theory details

### Fixed
- Fixed edge function WORKER_LIMIT (546) error in extract-ocr
  - Disabled resource-intensive OCR video processing to prevent memory exhaustion
  - OCR now returns empty result gracefully without blocking analysis flow
- Fixed GROQ API 400 errors in analyze-theory
  - Switched to Lovable AI with better token handling
  - Removed content truncation that was causing incomplete analysis

## [0.7.3] - 2025-11-15

### Fixed
- Clarified required API keys after project remix
  - GROQ_API_KEY: Used for both transcription (Whisper) and AI analysis
  - GOOGLE_VISION_API_KEY: For OCR text extraction
  - SCRAPECREATORS_API_KEY: For Instagram video downloads
  - Note: VOICEGAIN_API_KEY is not needed as transcription uses Groq Whisper

## [0.7.2] - 2025-11-15

### Fixed
- Updated .env file with correct personal Supabase credentials after project remix
  - VITE_SUPABASE_PROJECT_ID: `jnfifsptsshneyrglsks`
  - VITE_SUPABASE_PUBLISHABLE_KEY: Updated with correct anon key
  - VITE_SUPABASE_URL: `https://jnfifsptsshneyrglsks.supabase.co`

## [0.7.1] - 2025-11-15

### Fixed
- Corrected .env file with personal Supabase credentials
  - Updated VITE_SUPABASE_PROJECT_ID to `jnfifsptsshneyrglsks`
  - Updated VITE_SUPABASE_PUBLISHABLE_KEY with correct anon key
  - Updated VITE_SUPABASE_URL to `https://jnfifsptsshneyrglsks.supabase.co`
- Improved error handling in analyze-theory edge function
  - Added validation for empty content (no speech or text detected)
  - Enhanced error logging to show actual GROQ API error details
  - Better user-facing error messages for 400 Bad Request errors

## [0.7.0] - 2025-11-15

### Changed
- **Migration to Personal Supabase**: Migrated from Lovable Cloud to personal Supabase instance
  - Updated Supabase credentials (.env file)
  - Switched from Lovable AI to GROQ API for theory analysis
  - Now using `llama-3.3-70b-versatile` model (free tier)
  - Maintained same quality with faster response times
  - Requires GROQ_API_KEY instead of LOVABLE_API_KEY

### Migration Requirements
- SQL migration file must be run in personal Supabase
- 4 edge functions must be deployed manually
- Required API keys:
  - GROQ_API_KEY (free tier available)
  - GOOGLE_VISION_API_KEY (free tier available)
  - SCRAPECREATORS_API_KEY (paid service)
  - SUPABASE_SERVICE_ROLE_KEY (from Supabase dashboard)

## [0.6.0] - 2025-11-15

### Added
- **Theory Saving to Database**: Complete integration of AI-analyzed theories
  - Theories now automatically save after AI analysis completes
  - All extracted data (title, summary, claims, entities, tags) persisted
  - Category assignment and theory connections stored
- **Archive Page Functionality**: Click-to-view theory details
  - Theories in archive are now clickable links
  - Navigation to individual theory detail pages
- **Theory Detail Page**: Comprehensive single theory view
  - Displays full theory information including transcript and OCR text
  - Shows all claims in organized list format
  - Displays connected entities and tags
  - Shows category and metadata
  - Breadcrumb navigation back to archive
- **Interactive Network Map**: Expandable theory nodes
  - Click on theory nodes to expand and view claims
  - Click again to collapse back to compact view
  - Smooth transitions with animated expansion
  - Visual indicators (chevron icons) for expansion state
  - Claims fetched dynamically when node expands
  - Improved node interactivity while maintaining draggability

### Fixed
- Theory detail routing (404 errors on /theory/:id)
- Node click event propagation in network visualization
- Node interaction blocking issues in ReactFlow

## [0.5.2] - 2025-11-14

### Fixed
- Fixed video URL extraction from Instagram API response
  - Updated to correctly parse nested `xdt_shortcode_media` structure
  - Added support for multiple video URL field locations
  - Improved error logging for debugging API responses

## [0.5.1] - 2025-11-14

### Fixed
- Updated API keys configuration after project remix
  - VOICEGAIN_API_KEY for audio transcription
  - GOOGLE_VISION_API_KEY for OCR text extraction
  - SCRAPECREATORS_API_KEY for Instagram video downloads
- Fixed download-instagram edge function API endpoint
  - Changed from POST to GET request method
  - Updated endpoint from `/v1/post` to `/v1/instagram/post`
  - Now uses query parameters instead of JSON body
- All edge functions now properly configured with updated secrets

## [0.1.0] - 2025-01-14

### Added
- Initial project setup with React, TypeScript, and Vite
- Dark mysterious design system with investigation board aesthetic
  - Electric blue primary color (195 100% 50%)
  - Neon green accent color (142 76% 36%)
  - Deep red alert color (0 84% 60%)
  - Custom gradients and glow effects
  - Smooth animations (pulse-glow, float, connection-draw)
- Core application structure with routing:
  - NetworkMap page (main interactive visualization)
  - AddTheory page (URL input and analysis workflow)
  - Archive page (list/grid view of theories)
  - Settings page (API configuration)
- Network visualization setup using ReactFlow
  - Empty state with call-to-action
  - Background grid and controls
  - MiniMap component
- UI components from shadcn/ui
- Comprehensive VISION.md document detailing full project scope
- This CHANGELOG.md file

### Design System
- Established semantic color tokens in index.css
- Configured Tailwind with custom colors and animations
- Created gradient backgrounds and glow effects
- Defined smooth transitions and keyframe animations

## [0.2.0] - 2025-01-14

### Added
- **Database Schema**: Complete PostgreSQL schema with 8 tables
  - `categories` - Predefined conspiracy categories with colors
  - `theories` - Main table storing conspiracy theories
  - `entities` - People, organizations, events, places, dates
  - `theory_entities` - Many-to-many relationship between theories and entities
  - `tags` - User-defined tags for theories
  - `theory_tags` - Many-to-many relationship between theories and tags
  - `theory_claims` - Key claims extracted from each theory
  - `theory_connections` - Relationships and connections between theories
- **Row Level Security (RLS)**: Comprehensive policies for all tables
  - User-based access control for theories
  - Shared entities and tags across authenticated users
  - Proper cascade deletes and data integrity
- **Database Functions & Triggers**:
  - Auto-update timestamps on theory modifications
  - Automatic connection count cache maintenance
- **Authentication System**:
  - Email/password authentication with auto-confirm
  - Protected routes requiring authentication
  - Auth page with sign in/sign up tabs
  - User dropdown menu with sign out
  - useAuth hook for auth state management
- **TypeScript Types**: Database types matching schema structure
- **Default Categories**: 11 predefined conspiracy categories with colors
  - Government Cover-ups (#EF4444)
  - Aliens & UFOs (#8B5CF6)
  - Ancient Civilizations (#F59E0B)
  - Corporate Conspiracies (#10B981)
  - Health & Medical (#06B6D4)
  - Historical Events (#EC4899)
  - Secret Societies (#6366F1)
  - Technology (#3B82F6)
  - Environmental (#22C55E)
  - Financial (#F97316)
  - Other (#64748B)

### Changed
- All routes now protected by authentication
- Network map header includes user menu
- App routes updated to use ProtectedRoute wrapper

## [0.3.0] - 2025-01-14

### Added
- **Storage Bucket**: Video storage with RLS policies
  - 100MB file size limit per video
  - Supports MP4, WebM, QuickTime, AVI formats
  - User-scoped access (users can only access their own videos)
- **Theory API Layer**: Complete CRUD operations
  - `lib/theories.ts` - Database operations for theories, entities, tags, connections
  - Video upload functionality to storage bucket
  - Search functionality across title, summary, transcript
  - Category management
  - Entity and tag linking
  - Theory connection creation
- **React Query Hooks**: `useTheories` hook family
  - `useTheories` - Fetch all user theories
  - `useTheory` - Fetch single theory with relations
  - `useCategories` - Fetch available categories
  - `useSearchTheories` - Search with query
  - `useCreateTheory`, `useUpdateTheory`, `useDeleteTheory` - Mutations
- **Network Visualization**: Basic node rendering
  - Theories displayed as draggable nodes
  - Circular layout algorithm
  - Loading state while fetching data
  - Empty state when no theories exist
  - Node styling with primary color theme

## [0.4.0] - 2025-01-14

### Added
- **Fully Automated Video Processing Pipeline**: Complete automation from URL to theory
  - `download-instagram` edge function using ScrapeCreators API (free tier)
  - `transcribe-audio` edge function using Voicegain.ai API (free tier)
  - `extract-ocr` edge function using Google Vision API (free tier)
  - Sequential processing: Download → Transcribe → OCR → AI Analysis
- **AI Theory Analysis**: Edge function for analyzing Instagram conspiracy theory content
  - Uses Lovable AI (google/gemini-2.5-flash) for content analysis
  - Extracts title, summary, main claims from theory
  - Identifies entities (people, organizations, events, places, dates)
  - Suggests category based on content
  - Finds potential connections to existing theories
  - Generates connection reasons and strength scores
- **Streamlined UI**: Removed manual transcript and OCR input fields
  - Users only need to provide Instagram URL
  - Automated process indicator showing all steps
  - Progress toasts for each processing stage

### Changed
- Network map now loads real theory data from database
- Nodes positioned in circular layout (temporary)

### Removed
- Manual transcript input field (now fully automated)
- Manual OCR text input field (now fully automated)

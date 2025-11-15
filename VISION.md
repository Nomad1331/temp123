# Conspiracy Theory Knowledge Base - Vision & Context

## Project Overview
A personal conspiracy theory knowledge base application that automatically organizes and connects theories discovered on Instagram reels. The app downloads Instagram content, performs multi-layer analysis (audio transcription, OCR text extraction, visual content analysis), and creates an interactive network visualization showing connections between theories.

## The Core Problem
Users frequently encounter fascinating conspiracy theory content on Instagram reels, but the captions are intentionally vague (e.g., "Wait till you see this 👀") due to platform censorship. The actual theories are revealed only through video content - voiceovers, text overlays, and visuals. Manually organizing these theories and tracking their connections is time-consuming and often forgotten.

## How It Works

### Step 1: Content Acquisition
- User pastes Instagram reel URL into the app
- App uses reliable Instagram scraping API (HikerAPI or Scrape Creators) to download video
- More stable than RapidAPI alternatives that break frequently with Instagram updates

### Step 2: Multi-Layer AI Analysis
The app performs comprehensive analysis across multiple data sources:

**Audio Analysis:**
- Extract audio track from video
- Transcribe using Whisper or Groq speech-to-text
- Captures all voiceovers and narration

**Visual Text Extraction (OCR):**
- Process video frames to detect on-screen text
- Includes text overlays, burned-in captions, screenshots of documents
- Uses Google Vision API or OCR.space

**Visual Content Analysis:**
- Analyze images and video frames
- Identify logos, symbols, faces, locations
- Recognize visual evidence being presented

**AI Synthesis:**
After extracting all content, AI analyzes everything together to determine:
- Main conspiracy theory being discussed
- Key claims and evidence presented
- People, organizations, events, places, dates mentioned
- Category assignment (government cover-ups, aliens, ancient civilizations, etc.)
- Relevant tags
- Connections to existing theories in database

### Step 3: Manual Review Before Saving
Critical human-in-the-loop step to catch AI errors:
- Review AI-generated title
- Check complete summary
- Verify extracted key claims
- Confirm identified entities (people, orgs, events, dates)
- Validate suggested category and tags
- Review proposed theory connections and reasoning
- Edit any field with single click
- Add missing context
- Remove false positives
- Confirm before saving

### Step 4: Smart Storage & Organization
Data stored in Supabase with complex relationship tracking:
- User-edited title and comprehensive summary
- All key points and evidence
- Named entities: people, organizations, places, events, dates
- Auto-generated tags and categories
- Relationship links to connected theories
- Original Instagram URL and downloaded video
- Full audio transcript
- All extracted on-screen text
- User's personal notes
- Timestamp of addition

### Step 5: Interactive Network Visualization
The centerpiece - visual knowledge graph showing theory connections:
- Each theory as draggable node/bubble
- Lines connecting related theories
- Color-coded by category
- Node size reflects connection count (importance)
- Click node to view details in sidebar
- Smooth zoom and pan
- Filter by category, people, events
- Search with highlighting
- Auto-updates as theories added
- Reveals patterns and clusters
- Manual layout adjustment option

Technology: React Flow or D3.js

## Three Main Views

### View 1: Add New Theory
- Clean input interface for Instagram URLs
- Clear loading states for each processing step:
  - Downloading video
  - Extracting and transcribing audio
  - Reading on-screen text
  - Analyzing visual content
  - AI processing and generating summary
- Comprehensive review interface showing all AI analysis
- Editable fields for corrections
- "Save to Knowledge Base" confirmation button

### View 2: Network Map (Primary View)
- Full-screen interactive theory network
- Visual web showing all connections
- Detailed sidebar on node click showing:
  - Playable video
  - Title and full summary
  - Key claims list
  - Clickable entity tags
  - Related theories section
  - Personal notes
  - Edit/delete buttons
- Close sidebar to continue exploring
- Jump between nodes via related theories

### View 3: Archive/List
Traditional list/grid view with:
- Video thumbnails
- Titles and brief summaries
- Category badges
- Key tags
- Date added
- Connection count

Features:
- Universal search (titles, summaries, entities, tags)
- Filter by category, tags, date, connection count
- Sort options (date, connections, alphabetical)
- Grid/list view toggle
- Click for detailed view

## Detailed Theory View
Full-screen page showing:
- Video player with controls
- Complete title and summary
- Key claims (bullet points/numbered)
- Entity tags (colored, clickable)
- Category and all tags
- Related theories with connection explanations
- Mini network map (local neighborhood view)
- Personal notes section (editable)
- Collapsible full transcript
- Collapsible extracted on-screen text
- Edit/delete buttons
- Back navigation

## Settings/Configuration
- Instagram scraping API key (HikerAPI/Scrape Creators)
- Transcription service API key (Whisper/Groq)
- OCR service API key (Google Vision/OCR.space)
- AI analysis service API key
- Supabase database configuration
- Category management (add, rename, recolor, delete)
- Master tag list management
- Color scheme preferences
- Data export (JSON download)
- Data import (JSON upload)
- Clear all data (with confirmation)

## Design Aesthetic

### Visual Theme
Dark, cinematic detective investigation board aesthetic - True Detective meets The Matrix

### Color Palette
- Base: Deep charcoal/dark grays (not pure black)
- Primary: Electric blue (195 100% 50%) - connections, interactive elements
- Accent: Neon green (142 76% 36%) - matrix-style data highlights
- Alert: Deep red (0 84% 60%) - important connections, warnings
- Mysterious glow effects on interactive elements

### Design Principles
- Smooth, cinematic animations
- Clean modern typography (serious but not boring)
- Network map feels like exploring the matrix
- Investigating secret connections vibe
- Not cluttered or chaotic
- Building a secret research database feeling

## Key Behaviors & Details

### Video Analysis Depth
Conspiracy reels require thorough analysis:
- Text overlays appearing at different timestamps
- Sequential voiceover explanations
- Screenshots/images of evidence
- Multiple claims throughout video
- References to other theories
- Music with relevant lyrics
- Dates, names, locations (verbal and visual)

Analysis must capture ALL content from every source (audio + OCR + visual) and synthesize coherently.

### Theory Connection Logic
Connect theories when they share:
- Same people mentioned
- Same organizations
- Same events
- Same locations
- Same time periods
- Similar topics/themes
- Related categories

Connection strength based on shared elements:
- More common elements = stronger connection
- Thicker/different colored lines for strong connections

### Manual Review Importance
Essential for catching AI errors:
- Misidentified people (similar names confused)
- Wrong dates (mishearing numbers)
- Missing context (sarcasm, quotes misunderstood)
- Over-connecting (coincidental common words)
- Wrong category assignment

Review interface must enable:
- Quick scanning of extracted data
- Single-click editing
- Adding missed information
- Removing false positives
- Adjusting suggested connections

### Discovery & Pattern Recognition
Network map should reveal insights:
- Multiple theories mentioning same person/entity
- Clusters from same time period
- Central hub theories with many connections
- Isolated theory clusters on specific topics
- Category distribution patterns

Potential features:
- Highlight all theories mentioning specific entity (on tag click)
- Show highly interconnected clusters
- Timeline view (chronological arrangement)
- Statistics dashboard (breakdowns, patterns)

## Success Metrics
- 10 seconds to paste URL and start analysis
- App handles heavy lifting (download, transcribe, extract, analyze)
- Quick review and edit of AI work
- Single click to save
- Over time: rich interconnected theory web
- Visual pattern discovery
- Permanent organized knowledge base
- No forgotten Instagram saves
- Discover connections never noticed manually
- Map complexity grows with additions
- Hidden structural patterns revealed

## Technical Stack (Recommended)
- Frontend: React with TypeScript
- Network Visualization: React Flow or D3.js
- Backend: Lovable Cloud (Supabase)
- Database: PostgreSQL (complex relationships)
- Storage: Supabase Storage (video files)
- APIs:
  - Instagram: HikerAPI or Scrape Creators
  - Transcription: Whisper or Groq
  - OCR: Google Vision or OCR.space
  - AI Analysis: Lovable AI (GPT/Claude)

## Future Enhancements (Not in v1)
- Timeline view showing theories chronologically
- Statistics dashboard with breakdowns
- Cluster detection algorithms
- Export to various formats
- Collaborative features
- Mobile app
- Browser extension for one-click saves
- Advanced search with boolean operators
- Theory merging/splitting
- Version history
- Automated connection suggestions
- Related content recommendations

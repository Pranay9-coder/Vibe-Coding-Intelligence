# VC Intelligence Interface + Live Enrichment

A production-ready MVP for enterprise VC scouting with AI-powered company enrichment.

## 🎯 Overview

VC Intelligence is a Harmonic-style platform enabling venture capitalists to:
- **Discover** companies through advanced search and filtering
- **Analyze** company websites using AI and web scraping
- **Organize** companies into curated lists
- **Score** companies against custom theses
- **Export** data in multiple formats (CSV, JSON)

## ✨ Key Features

### 1. **Company Discovery** (`/companies`)
- Search by company name or description
- Filter by sector, funding stage, and location
- Sortable table with pagination
- Quick-view profile links
- 10+ companies in mock dataset

### 2. **Company Profiles** (`/companies/[id]`)
- Full company overview with key metrics
- Website and signal timeline
- **Live Enrichment** powered by Gemini 1.5 Flash
- Notes section with localStorage persistence
- Add to list functionality
- Thesis scoring integration

### 3. **Smart Lists** (`/lists`)
- Create custom company collections
- Add/remove companies
- Export as CSV or JSON
- Full localStorage persistence
- Bulk operations support

### 4. **Saved Searches** (`/saved`)
- Save frequent search queries
- Quick access to filtered results
- Search history tracking
- Filter persistence

### 5. **Live Enrichment API** (`/api/enrich`)

**How It Works:**
1. Accept public company website URL
2. Fetch HTML with axios (10s timeout)
3. Parse main content with cheerio
4. Extract up to 8,000 characters of visible text
5. Send to Gemini 1.5 Flash model
6. Return structured JSON with insights
7. Cache results for 24 hours
8. Retry once on failure

**Response Format:**
```json
{
  "summary": "1-2 sentence overview",
  "whatTheyDo": ["bullet1", "bullet2", "bullet3"],
  "keywords": ["kw1", "kw2", "kw3"],
  "derivedSignals": ["signal1", "signal2"],
  "sources": [{"url": "https://...", "timestamp": "2026-02-22T..."}]
}
```

## 🏗️ Architecture

### Tech Stack
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Web Scraping**: Axios + Cheerio
- **AI**: Google Gemini 1.5 Flash API
- **Storage**: localStorage (client-side)
- **Icons**: Lucide React
- **Deployment**: Vercel Ready

### Folder Structure
```
/app
  /api/enrich              # Gemini enrichment endpoint
  /companies               # Company listing page
  /companies/[id]          # Company detail page
  /lists                   # Lists management
  /saved                   # Saved searches
  page.tsx                 # Landing page
  layout.tsx               # Root layout

/components
  Sidebar.tsx              # Navigation
  Header.tsx               # Global search
  Button.tsx               # Reusable button
  Skeleton.tsx             # Loading states
  Toast.tsx                # Notifications
  CompaniesPage.tsx        # Companies listing
  CompanyDetailPage.tsx    # Company detail
  ListsPage.tsx            # Lists management
  SavedSearchesPage.tsx    # Saved searches

/lib
  utils.ts                 # Utility functions
  storage.ts               # localStorage helpers

/types
  index.ts                 # TypeScript interfaces

/data
  companies.json           # Mock company dataset
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ (LTS)
- npm or pnpm
- Gemini API key from [Google AI Studio](https://aistudio.google.com)

### Installation

```bash
cd d:\Projects\vc-intelligence
npm install
echo "GEMINI_API_KEY=your_api_key_here" > .env.local
```

### Environment Variables

```bash
# .env.local
GEMINI_API_KEY=your_key_here
```

**⚠️ NEVER commit .env.local to version control**

### Development

```bash
npm run dev       # Start dev server (http://localhost:3000)
npm run lint      # Run linter
npm run build     # Build for production
npm start         # Start production server
```

## 🔐 Security

### API Key Protection
- API keys never exposed to frontend
- Only server-side route can access `GEMINI_API_KEY`
- Environment variables via `.env.local` (git-ignored)
- Vercel deployment uses project settings

### Web Scraping
- Respects robots.txt through responsible timeout (10s max)
- User-Agent header included
- Handles timeouts gracefully
- Extracts visible text only
- Max 8,000 character limit per request

### Data Handling
- Company data stored only in localStorage
- No backend database in MVP
- Enrichment results cached in-memory (24 hour TTL)
- Each session isolated

## 🧪 Testing the Enrichment

```typescript
const response = await fetch('/api/enrich', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ url: 'https://company.example.com' })
});

const enriched = await response.json();
console.log(enriched.summary);
console.log(enriched.keywords);
```

## 📊 Thesis Scoring

Compare extracted keywords against custom investment thesis:

```typescript
const thesis = {
  name: "AI Infrastructure",
  keywords: ["machine learning", "infrastructure", "scaling"],
  sectors: ["AI/ML", "Cloud"]
};

const score = scoreCompanyAgainstThesis(
  enrichedData.keywords,
  thesis
);

// Returns: { score: 75, explanation: [...], matchedKeywords: [...] }
```

## 💾 Persistence

All user data persists in localStorage:
- **Notes**: `vc_notes` (per-company annotations)
- **Lists**: `vc_lists` (company collections)
- **Searches**: `vc_saved_searches` (query history)
- **Thesis**: `vc_thesis` (investment criteria)

## 🎨 UI/UX Features

- **Skeleton Loaders**: Visual feedback during data fetches
- **Toast Notifications**: Success/error feedback
- **Responsive Design**: Mobile-first, all devices
- **Premium SaaS Styling**: Tailwind gradients
- **Accessibility**: WCAG compliance

## 📦 Deployment to Vercel

```bash
# Option 1: CLI
npm i -g vercel
vercel

# Option 2: Set environment variables
vercel env add GEMINI_API_KEY

# Deploy
vercel --prod
```

## 🔄 Workflow

```
Landing (/) → Browse (/companies) → Profile (/companies/[id])
                                     ├─ Enrich
                                     ├─ Notes
                                     └─ Add to List
                                           ↓
                                     Manage Lists (/lists)
                                     ├─ Export CSV/JSON
                                     └─ Share
                                           ↓
                                     Saved Searches (/saved)
```

## 📈 Future Improvements

- Database integration (PostgreSQL)
- Multi-user authentication
- AI-powered semantic search
- Crunchbase/PitchBook integrations
- Deal velocity analytics
- Bulk enrichment
- White-label support
- Mobile app (React Native)
- Real-time monitoring webhooks

## 📝 API Reference

### POST /api/enrich

**Request:**
```json
{ "url": "https://example.com" }
```

**Response (200):**
```json
{
  "summary": "...",
  "whatTheyDo": ["...", "...", "..."],
  "keywords": ["...", "...", "..."],
  "derivedSignals": ["...", "...", "..."],
  "sources": [{ "url": "...", "timestamp": "..." }]
}
```

**Error (400/500):**
```json
{ "error": "Enrichment failed", "message": "..." }
```

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| API Key Not Found | Add to .env.local, restart dev server |
| Enrichment Timeout | Website slow/inaccessible, automatic retry included |
| localStorage Not Working | Enable cookies, check not in incognito |

## 📄 License

Production-ready MVP • v1.0 • 2026

---

**Built with ❤️ for venture capital teams**

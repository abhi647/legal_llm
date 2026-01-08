# Legal Workspace

A full-stack case-based legal workspace with AI-powered document analysis, legal drafting, and SEC research capabilities.

## Features

- **Document Management**: Upload and manage PDF case documents with automatic text extraction
- **Document Chat**: Conversational AI assistant for querying case documents with citations
- **Legal Q&A**: Structured legal analysis using IRAC framework based on case documents
- **Legal Drafting**: Generate court-ready documents (motions, briefs, memos) from case files
- **Case Summarization**: Comprehensive case summaries with timeline and risk assessment
- **SEC Research**: Research company filings and legal matters with two modes:
  - **Research**: Fast search with top results
  - **Deep Research**: Multi-step comprehensive research

## Tech Stack

- **Frontend**: Next.js 14+ (App Router), React, TypeScript, Tailwind CSS
- **UI Components**: shadcn/ui
- **Backend**: Next.js API Routes
- **Database**: SQLite with Prisma ORM
- **AI**: Claude API (Anthropic) with mock mode
- **Search**: Exa API with mock mode
- **PDF Processing**: pdf-parse
- **RAG**: Lightweight TF-IDF-style keyword scoring

## Prerequisites

- Node.js 18+
- npm or yarn

## Setup

1. **Clone and Install**

```bash
cd legal-workspace
npm install
```

2. **Environment Variables**

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

Edit `.env`:
```env
DATABASE_URL="file:./dev.db"

# Optional: Add API keys for real API calls
ANTHROPIC_API_KEY=your_anthropic_key_here
ANTHROPIC_MODEL=claude-sonnet-4-5-20250929

EXA_API_KEY=your_exa_key_here

# Set to false to use real APIs (requires keys)
USE_MOCK_APIS=true
```

3. **Database Setup**

```bash
npm run prisma:generate
npm run prisma:push
npm run seed
```

4. **Run Development Server**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint
- `npm test` - Run unit tests with Vitest
- `npm run test:e2e` - Run E2E tests with Playwright
- `npm run seed` - Seed database with sample data
- `npm run prisma:generate` - Generate Prisma client
- `npm run prisma:push` - Push schema changes to database

## Testing

### Unit Tests

Tests for core utilities (chunking, retrieval, citations):

```bash
npm test
```

### API Tests

Tests for database operations and API logic:

```bash
npm test __tests__/api
```

### E2E Tests

End-to-end tests with Playwright:

```bash
npm run test:e2e
```

Note: E2E tests require the dev server to be running or will start it automatically.

## Usage

### Creating a Case

1. Click "New Case" on dashboard
2. Enter case title and description
3. Click "Create Case"

### Uploading Documents

1. Open a case
2. Go to "Documents" tab
3. Click "Upload PDF" and select your PDF file
4. Text is automatically extracted (if extraction fails, click "Re-extract")

### Document Chat

1. Go to "Doc Chat" tab
2. Ask questions about your documents
3. AI responds with citations to specific document sections

### Generating Drafts

1. Go to "Drafting" tab
2. Select draft type (Motion to Dismiss, Opposition, Memo)
3. Add optional instructions
4. Click "Generate Draft"
5. Review and copy the generated document

### Case Summarization

1. Go to "Summarize" tab
2. Click "Generate Summary"
3. View comprehensive summary with timeline and risk assessment

### SEC Research

1. Go to "SEC Research" tab
2. Enter company name and legal question
3. Choose Research (fast) or Deep Research (comprehensive)
4. Click "Start Research"
5. View analysis and source citations

## Architecture

### Data Model

- **Workspace**: Organization container
- **Case**: Legal case with documents and artifacts
- **Document**: PDF files with extracted text
- **ChatThread**: Conversation threads (Doc Chat, Q&A, etc.)
- **ChatMessage**: Individual messages with citations
- **Draft**: Generated legal documents
- **ResearchRun**: SEC research results

### RAG Implementation

- Text chunking with configurable size and overlap (default: 1000 chars, 200 overlap)
- TF-IDF-style keyword scoring for retrieval
- Top-k chunk selection with citations
- Context formatting for LLM

### Mock APIs

When `USE_MOCK_APIS=true` or API keys are missing:
- Claude responses are simulated with realistic legal content
- Exa returns mock SEC filing results
- Allows full testing without API costs

### API Endpoints

- `POST /api/cases` - Create case
- `GET /api/cases` - List all cases
- `GET /api/cases/[id]` - Get case details
- `POST /api/cases/[id]/documents` - Upload document
- `POST /api/cases/[id]/extract/[docId]` - Re-extract text
- `POST /api/chat` - Chat with documents
- `POST /api/summary` - Generate summary
- `POST /api/draft` - Generate legal draft
- `POST /api/research/sec` - SEC research

## Security Notes

- This is a development/demo application
- Single-user setup (no authentication implemented)
- For production use, add:
  - User authentication
  - Authorization/access control
  - Input validation and sanitization
  - Rate limiting
  - Secure file upload handling
  - Environment variable protection

## File Structure

```
legal-workspace/
├── app/
│   ├── api/            # API routes
│   ├── cases/[id]/     # Case detail page
│   ├── layout.tsx      # Root layout
│   ├── page.tsx        # Dashboard
│   └── globals.css     # Global styles
├── components/
│   ├── ui/             # shadcn/ui components
│   └── case/           # Case-specific components
├── lib/
│   ├── prisma.ts       # Prisma client
│   ├── pdf.ts          # PDF extraction
│   ├── rag.ts          # RAG utilities
│   ├── claude.ts       # Claude API client
│   ├── exa.ts          # Exa API client
│   └── utils.ts        # Utilities
├── prisma/
│   ├── schema.prisma   # Database schema
│   └── seed.ts         # Seed script
├── __tests__/          # Unit and API tests
├── e2e/                # E2E tests
└── data/uploads/       # Uploaded files
```

## Troubleshooting

**Database Issues**
```bash
# Reset database
rm prisma/dev.db
npm run prisma:push
npm run seed
```

**PDF Extraction Fails**
- Ensure PDF is text-based (not scanned image)
- Try re-extracting from Documents tab
- Check file is valid PDF format

**Mock APIs Not Working**
- Verify `USE_MOCK_APIS=true` in `.env`
- Restart dev server after changing `.env`

## License

ISC

## Contributing

This is a demo/MVP project. For production use, additional hardening and features are recommended.

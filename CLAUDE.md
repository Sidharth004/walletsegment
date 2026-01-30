# Project: WalletSegment

## What This Is
A free web tool that lets crypto growth marketers upload a CSV of wallet addresses and automatically get them segmented into behavioral cohorts (Whales, Dormant Users, DeFi Power Users, etc.) in under 3 minutes. Eliminates 15+ hours of manual Etherscan checking and spreadsheet work per campaign.

---

## Core Features

1. **CSV Upload & Parsing**: Drag-and-drop CSV with wallet addresses → validate format → parse into array
2. **Batch Wallet Analysis**: Send addresses to Alchemy API → fetch balance, tx count, token holdings, NFTs, first/last tx → cache results for 7 days
3. **Auto-Cohort Classification**: Apply predefined rules (e.g., balance >$50k = Whale) → tag each wallet with matching cohorts
4. **Results Dashboard**: Display cohort distribution chart + filterable wallet table → export to CSV
5. **Local Caching**: Store analyzed wallets in browser localStorage → avoid re-analyzing same addresses

---

## Tech Stack

- **Language**: TypeScript
- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS + shadcn/ui components
- **State Management**: Zustand (global state) + React Query (API caching)
- **Charts**: Recharts
- **CSV Parsing**: PapaParse
- **Blockchain API**: Alchemy SDK (Ethereum only for MVP)
- **Hosting**: Vercel (free tier)
- **Database**: None (browser localStorage only for MVP)

---

## File Structure

```
/walletsegment
  /src
    /app
      page.tsx                    # Landing page
      /analyze
        page.tsx                  # Main analysis interface
      /api
        /wallet
          batch-analyze.ts        # API route: fetches wallet data
    /components
      /ui                         # shadcn components
      CsvUpload.tsx              # File upload component
      AnalysisProgress.tsx       # Progress bar
      CohortChart.tsx            # Distribution visualization
      WalletTable.tsx            # Filterable results table
    /lib
      /alchemy
        client.ts                 # Alchemy SDK setup
        fetchers.ts               # Wallet data fetching functions
      /cohorts
        definitions.ts            # Cohort rules (Whale, Dormant, etc)
        classifier.ts             # Logic to apply rules to wallet data
      /cache
        localStorage.ts           # Cache management utilities
      utils.ts                    # Helper functions
    /types
      wallet.ts                   # TypeScript interfaces
      cohort.ts
  /public
    /samples
      sample-wallets.csv          # Demo data for users
  README.md
  package.json
  tsconfig.json
  tailwind.config.js
```

---

## User Flow

### Happy Path

1. User lands on homepage → clicks "Analyze Wallets"
2. User drags CSV file (or clicks "Try Sample Data")
3. System validates CSV format → shows "✓ 523 addresses found"
4. User clicks "Analyze" button
5. System processes in batches of 50 wallets:
   - Shows progress bar "Analyzing 156/523..."
   - Fetches from Alchemy API (checks cache first)
   - Applies cohort classification rules
6. System displays results dashboard:
   - Pie chart: cohort distribution
   - Table: all wallets with tags, filterable by cohort
7. User clicks "Export CSV" → downloads results with cohort tags

### Edge Cases

- **Invalid CSV format**: Show error "Expected column: 'address'. Found: 'wallet_id'" → suggest fix
- **API rate limit hit**: Pause for 1 second → retry → if still fails, show "Too many requests, try smaller batch"
- **Invalid wallet address**: Skip invalid addresses → show warning "Skipped 3 invalid addresses"
- **Cache expired**: Re-fetch data silently → show "(Updated)" indicator
- **Empty CSV**: Show error "No addresses found. Please upload valid CSV"
- **Browser storage full**: Clear old cache entries → notify user "Cleared old analyses to make room"

---

## Specific Requirements

### Authentication
- None for MVP (fully anonymous, no accounts)

### API Endpoints Needed

**Internal API Routes:**
```typescript
POST /api/wallet/batch-analyze
  Input: { 
    addresses: string[], 
    forceFresh?: boolean 
  }
  Output: { 
    results: WalletAnalysis[], 
    cached: number, 
    fetched: number,
    errors: { address: string, reason: string }[]
  }
```

**Alchemy API Calls (via SDK):**
- `alchemy.core.getBalance(address)` → ETH balance
- `alchemy.core.getTransactionCount(address)` → Total tx count
- `alchemy.core.getTokenBalances(address)` → ERC-20 holdings
- `alchemy.nft.getNftsForOwner(address)` → NFT count
- `alchemy.core.getAssetTransfers({ fromAddress, category })` → Tx history

---

## Data Models

```typescript
interface WalletAnalysis {
  address: string;
  balance: number;              // ETH in USD
  nativeBalance: number;        // ETH amount
  txCount: number;
  tokenCount: number;
  nftCount: number;
  firstTxDate: Date | null;
  lastTxDate: Date | null;
  walletAge: number;            // Days since first tx
  daysSinceLastTx: number;
  cohorts: CohortTag[];
  analyzedAt: Date;
}

interface CohortTag {
  id: string;                   // 'whale', 'dormant', etc
  name: string;                 // '🐋 Whale'
  color: string;                // Hex color for UI
}

interface CohortDefinition {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  rules: CohortRule[];
}

interface CohortRule {
  field: keyof WalletAnalysis;
  operator: 'gt' | 'lt' | 'eq' | 'between';
  value: number | [number, number];
}

interface AnalysisCache {
  [address: string]: {
    data: WalletAnalysis;
    cachedAt: number;           // Unix timestamp
    expiresAt: number;          // Unix timestamp (7 days)
  }
}
```

---

## Cohort Definitions (Predefined Rules)

Define at least these 5 cohorts in `/lib/cohorts/definitions.ts`:

1. **🐋 Whale**
   - Balance > $50,000
   - Color: #3B82F6 (blue)

2. **💎 Diamond Hands**
   - Wallet age > 365 days
   - Days since last tx < 30
   - Color: #8B5CF6 (purple)

3. **😴 Dormant**
   - Days since last tx > 180
   - Color: #6B7280 (gray)

4. **⚡ DeFi Power User**
   - Token count > 10
   - Tx count > 100
   - Color: #10B981 (green)

5. **🆕 New Wallet**
   - Wallet age < 30 days
   - Color: #F59E0B (amber)

---

## Error Handling

- **Network errors**: Retry up to 3 times with exponential backoff → show user-friendly message
- **Invalid addresses**: Skip and log → show count of skipped addresses
- **API quota exceeded**: Pause analysis → suggest user export partial results → resume later
- **Browser crashes**: Persist progress in localStorage → offer resume on reload
- **Parsing errors**: Show specific CSV line number with error → provide formatting guide

---

## Testing

### Unit Tests (Vitest)
- Cohort classification logic
- CSV parsing edge cases
- Cache expiration logic
- Wallet address validation

### Integration Tests
- Mock Alchemy API responses
- End-to-end flow: upload → analyze → export

### E2E Tests (Playwright)
- Complete user journey with sample data

---

## Examples/References

**Similar Tools (for UX inspiration):**
- [Nansen](https://www.nansen.ai/) - cohort methodology
- [DeBank](https://debank.com/) - wallet profiling UI
- [Dune Analytics](https://dune.com/) - dashboard layouts

**Mockup Vision:**
```
┌─────────────────────────────────────────────────────┐
│  WalletSegment                          [Try Demo]  │
├─────────────────────────────────────────────────────┤
│                                                      │
│  ╔═══════════════════════════════════════════════╗  │
│  ║  Drop CSV here or click to upload            ║  │
│  ║  Expected format: address (one per line)     ║  │
│  ╚═══════════════════════════════════════════════╝  │
│                                                      │
│  ✓ wallets.csv (523 addresses)                      │
│  [Analyze Wallets]                                   │
│                                                      │
│  ──────────────────────────────────────────────────  │
│  Results                                             │
│  🐋 Whales: 45 (8.6%)   ████████░                   │
│  ⚡ DeFi Users: 89 (17%) ████████████████░           │
│  😴 Dormant: 123 (24%)  ████████████████████░        │
│  💎 Diamond: 201 (38%)  ██████████████████████████░  │
│                                                      │
│  [Export CSV] [Filter: All ▼]                       │
│                                                      │
│  Address         Balance    Cohorts      Last Tx    │
│  0x742d...bEb   $127.5k    🐋💎          2h ago     │
│  0xabc1...23f   $1.2k      ⚡           5d ago     │
└─────────────────────────────────────────────────────┘
```

---

## Out of Scope (for MVP)

❌ User accounts / authentication  
❌ Multi-chain support (Polygon, Solana, etc) - **Ethereum ONLY**  
❌ Custom cohort builder (users can't define own rules yet)  
❌ Saved analyses (no backend storage)  
❌ API access for developers  
❌ Time-series tracking (analyzing same wallets over time)  
❌ Team collaboration features  
❌ Advanced DeFi protocol analysis (Uniswap positions, Aave loans)  
❌ Social graph analysis (which wallets interact with each other)  
❌ Automated scheduled analyses  
❌ Email reports  
❌ Integration with other tools (Zapier, etc)

---

## Success Criteria

✅ User can upload CSV with 500 wallet addresses  
✅ System analyzes all wallets in under 3 minutes  
✅ Results show at least 5 different cohort types  
✅ Cohort classification is >80% accurate (manual spot-check validation)  
✅ Cache works: re-analyzing same wallets takes <10 seconds  
✅ Export CSV includes original address + cohort tags  
✅ Works on mobile browsers (responsive design)  
✅ Page loads in <2 seconds  
✅ No errors for valid CSV inputs  
✅ Graceful degradation if API is slow/down  
✅ localStorage doesn't exceed 5MB (cleanup old entries)  
✅ All unit tests pass (>80% coverage)  
✅ Zero API costs (stays within Alchemy free tier)

---

## Performance Benchmarks

- **Analysis speed**: 500 wallets in <180 seconds (6 wallets/second with caching)
- **Cache hit rate**: >70% for repeated analyses
- **API calls**: <10 per wallet (batch requests where possible)
- **Bundle size**: <500KB initial load
- **Time to interactive**: <3 seconds on 3G

---

## Environment Variables

Create a `.env.local` file with:
```
NEXT_PUBLIC_ALCHEMY_API_KEY=your_alchemy_api_key_here
```

---

## Getting Started

1. Get free Alchemy API key from: https://dashboard.alchemy.com/
2. Run `npm install`
3. Add API key to `.env.local`
4. Run `npm run dev`
5. Test with sample CSV in `/public/samples/sample-wallets.csv`

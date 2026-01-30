# WalletSegment

A free web tool that lets crypto growth marketers upload a CSV of wallet addresses and automatically get them segmented into behavioral cohorts.

## Getting Started

1. Get free Alchemy API key from: https://dashboard.alchemy.com/
2. Run `npm install`
3. Create `.env.local` file and add your API key:
   ```
   NEXT_PUBLIC_ALCHEMY_API_KEY=your_alchemy_api_key_here
   ```
4. Run `npm run dev`
5. Test with sample CSV in `/public/samples/sample-wallets.csv`

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Alchemy SDK
- Zustand
- React Query
- Recharts
- PapaParse

## Project Structure

See CLAUDE.md for full project documentation and specifications.

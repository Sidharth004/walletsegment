import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, Upload, Zap, Download, Clock } from 'lucide-react';
import { COHORT_DEFINITIONS } from '@/lib/cohorts/definitions';

/**
 * Landing page for WalletSegment
 */
export default function HomePage() {
  return (
    <main className="min-h-screen">
      {/* Header */}
      <header className="border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold">WalletSegment</h1>
          <Link href="/analyze">
            <Button>Analyze Wallets</Button>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-5xl font-bold mb-6">
            Segment Crypto Wallets in Minutes
          </h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Free web tool that automatically analyzes wallet addresses and categorizes
            them into behavioral cohorts. Save 15+ hours of manual work per campaign.
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/analyze">
              <Button size="lg">
                Get Started
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            <Link href="/analyze">
              <Button size="lg" variant="outline">
                Try Sample Data
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-gray-50 px-4">
        <div className="max-w-6xl mx-auto">
          <h3 className="text-3xl font-bold text-center mb-12">
            How It Works
          </h3>
          <div className="grid md:grid-cols-4 gap-6">
            <Card>
              <CardHeader>
                <Upload className="w-10 h-10 text-primary mb-2" />
                <CardTitle className="text-lg">1. Upload CSV</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Drag and drop your CSV file with wallet addresses
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Zap className="w-10 h-10 text-primary mb-2" />
                <CardTitle className="text-lg">2. Auto-Analyze</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  AI analyzes balance, transactions, and on-chain activity
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Clock className="w-10 h-10 text-primary mb-2" />
                <CardTitle className="text-lg">3. View Results</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Get instant cohort distribution charts and insights
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Download className="w-10 h-10 text-primary mb-2" />
                <CardTitle className="text-lg">4. Export</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Download CSV with cohort tags for your campaigns
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Cohorts */}
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <h3 className="text-3xl font-bold text-center mb-4">
            Available Cohorts
          </h3>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Wallets are automatically classified into these behavioral segments based on
            on-chain data
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {COHORT_DEFINITIONS.map((cohort) => (
              <Card key={cohort.id}>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center text-2xl"
                      style={{ backgroundColor: cohort.color + '20' }}
                    >
                      {cohort.icon}
                    </div>
                    <CardTitle className="text-lg">{cohort.name}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {cohort.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 bg-primary text-primary-foreground">
        <div className="max-w-4xl mx-auto text-center">
          <h3 className="text-4xl font-bold mb-6">
            Ready to segment your wallets?
          </h3>
          <p className="text-xl mb-8 opacity-90">
            Analyze up to 500 wallet addresses in under 3 minutes. Free forever.
          </p>
          <Link href="/analyze">
            <Button size="lg" variant="outline" className="bg-white text-primary hover:bg-gray-100">
              Start Analyzing Now
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 px-4">
        <div className="max-w-7xl mx-auto text-center text-sm text-muted-foreground">
          <p>
            WalletSegment - Free crypto wallet cohort analysis tool
          </p>
          <p className="mt-2">
            Built for crypto growth marketers. No login required. Data cached locally.
          </p>
        </div>
      </footer>
    </main>
  );
}

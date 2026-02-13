import { MintForm } from '@/components/mint-form'

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-background to-muted">
      <div className="container mx-auto py-20">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold mb-4">
            PCP-Fun
          </h1>
          <p className="text-xl text-muted-foreground mb-8">
            Discover your AI personality in 30 seconds
          </p>
          <div className="flex justify-center gap-4 text-sm">
            <span className="bg-secondary px-3 py-1 rounded-full text-xs">No account</span>
            <span className="bg-secondary px-3 py-1 rounded-full text-xs">No tracking</span>
            <span className="bg-secondary px-3 py-1 rounded-full text-xs">Public data only</span>
          </div>
        </div>

        <MintForm />
      </div>
    </main>
  )
}

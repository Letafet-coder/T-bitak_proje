import { Leaf } from "lucide-react"
import { PredictionForm } from "@/components/prediction-form"
import { CommentsSection } from "@/components/comments-section"
import { StatsBar } from "@/components/stats-bar"

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/60 bg-card">
        <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary shadow-sm">
                <Leaf className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-foreground">
                  AgroAI
                </h1>
                <p className="text-xs text-muted-foreground">
                  Akıllı Gübre Tahmin Sistemi
                </p>
              </div>
            </div>
            <div className="hidden sm:flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5">
              <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
              <span className="text-xs font-medium text-primary">KNN Model Aktif</span>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-8">
        {/* Hero Section */}
        <section className="text-center space-y-3">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground text-balance">
            Verinize Dayalı Gübre Tahmini
          </h2>
          <p className="mx-auto max-w-2xl text-sm sm:text-base text-muted-foreground text-pretty leading-relaxed">
            1000+ veri noktası ile eğitilmiş KNN modeli kullanarak toprak, iklim ve besin
            değerlerine göre en uygun gübreyi tahmin edin.
          </p>
        </section>

        {/* Stats */}
        <StatsBar />

        {/* Prediction Form + Result */}
        <PredictionForm />

        {/* Comments */}
        <CommentsSection />
      </div>

      {/* Footer */}
      <footer className="border-t border-border/60 bg-card mt-8">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
            <p>AgroAI - Akıllı Gübre Tahmin Sistemi</p>
            <p>KNN Tabanlı Tahmin Modeli | 1000+ Veri Noktası</p>
          </div>
        </div>
      </footer>
    </main>
  )
}

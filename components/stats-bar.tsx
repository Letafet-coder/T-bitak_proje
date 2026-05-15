import { Database, Sprout, MapPin, TreePine } from "lucide-react"

const stats = [
  {
    label: "ML Modeli",
    value: "RF",
    icon: TreePine,
    description: "Random Forest",
  },
  {
    label: "Karar Ağacı",
    value: "100",
    icon: TreePine,
    description: "Ensemble agac",
  },
  {
    label: "Mahsul Ceşidi",
    value: "11",
    icon: Sprout,
    description: "Farklı mahsul",
  },
  {
    label: "Bölge",
    value: "3",
    icon: MapPin,
    description: "Farklı şehir",
  },
]

export function StatsBar() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="flex items-center gap-3 rounded-xl border border-border/60 bg-card p-4 shadow-sm"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
            <stat.icon className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="text-xl font-bold text-foreground leading-none">{stat.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{stat.label}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

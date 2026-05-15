"use client"

import { useState } from "react"
import { Leaf, Thermometer, Droplets, FlaskConical, Sprout, MapPin, TreePine, BarChart3 } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  predict,
  TOPRAK_TURLERI,
  MAHSUL_TURLERI,
  SEHIRLER,
  GUBRE_ACIKLAMALARI,
  type PredictionInput,
  type PredictionResult,
} from "@/lib/fertilizer-data"

export function PredictionForm() {
  const [formData, setFormData] = useState<Partial<PredictionInput>>({
    sicaklik: 30,
    nem: 60,
    islaklik: 45,
    nitrojen: 12,
    potasyum: 0,
    fosfor: 20,
  })
  const [result, setResult] = useState<PredictionResult | null>(null)
  const [isAnimating, setIsAnimating] = useState(false)

  const handlePredict = () => {
    if (
      formData.sicaklik !== undefined &&
      formData.nem !== undefined &&
      formData.islaklik !== undefined &&
      formData.nitrojen !== undefined &&
      formData.potasyum !== undefined &&
      formData.fosfor !== undefined &&
      formData.toprakTuru &&
      formData.mahsulTuru &&
      formData.sehir
    ) {
      setIsAnimating(true)
      setResult(null)

      setTimeout(() => {
        const prediction = predict(formData as PredictionInput)
        setResult(prediction)
        setIsAnimating(false)
      }, 1000)
    }
  }

  const isFormValid =
    formData.sicaklik !== undefined &&
    formData.nem !== undefined &&
    formData.islaklik !== undefined &&
    formData.nitrojen !== undefined &&
    formData.potasyum !== undefined &&
    formData.fosfor !== undefined &&
    formData.toprakTuru &&
    formData.mahsulTuru &&
    formData.sehir

  return (
    <div className="grid gap-8 lg:grid-cols-5">
      {/* Input Form */}
      <Card className="lg:col-span-3 border-border/60 shadow-sm">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-lg font-semibold text-foreground">
            <FlaskConical className="h-5 w-5 text-primary" />
            Tahmin Parametreleri
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Toprak, iklim ve besin verilerini girerek en uygun gübre önerinizi görebilirsiniz.
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Numerical Inputs */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="Sıcaklık" className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                <Thermometer className="h-3.5 w-3.5 text-destructive" />
                {"Sıcaklık(°C)"}
              </Label>
              <Input
                id="Sıcaklık"
                type="number"
                min={15}
                max={50}
                value={formData.sicaklik ?? ""}
                onChange={(e) =>
                  setFormData({ ...formData, sicaklik: parseInt(e.target.value) || 0 })
                }
                className="bg-card"
                placeholder="25-40"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="nem" className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                <Droplets className="h-3.5 w-3.5 text-blue-500" />
                {"Nem (%)"}
              </Label>
              <Input
                id="nem"
                type="number"
                min={0}
                max={100}
                value={formData.nem ?? ""}
                onChange={(e) =>
                  setFormData({ ...formData, nem: parseInt(e.target.value) || 0 })
                }
                className="bg-card"
                placeholder="50-70"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="Islaklık" className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                <Droplets className="h-3.5 w-3.5 text-cyan-500" />
                {"Islaklık (%)"}
              </Label>
              <Input
                id="Islaklık"
                type="number"
                min={0}
                max={100}
                value={formData.islaklik ?? ""}
                onChange={(e) =>
                  setFormData({ ...formData, islaklik: parseInt(e.target.value) || 0 })
                }
                className="bg-card"
                placeholder="25-65"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="Azot " className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-primary-foreground">
                  N
                </span>
                Azot (N)
              </Label>
              <Input
                id="Azot "
                type="number"
                min={0}
                max={100}
                value={formData.nitrojen ?? ""}
                onChange={(e) =>
                  setFormData({ ...formData, nitrojen: parseInt(e.target.value) || 0 })
                }
                className="bg-card"
                placeholder="0-45"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="fosfor" className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-accent text-[9px] font-bold text-accent-foreground">
                  P
                </span>
                Fosfor (P)
              </Label>
              <Input
                id="fosfor"
                type="number"
                min={0}
                max={100}
                value={formData.fosfor ?? ""}
                onChange={(e) =>
                  setFormData({ ...formData, fosfor: parseInt(e.target.value) || 0 })
                }
                className="bg-card"
                placeholder="0-45"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="potasyum" className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-chart-4 text-[9px] font-bold text-foreground">
                  K
                </span>
                Potasyum (K)
              </Label>
              <Input
                id="potasyum"
                type="number"
                min={0}
                max={100}
                value={formData.potasyum ?? ""}
                onChange={(e) =>
                  setFormData({ ...formData, potasyum: parseInt(e.target.value) || 0 })
                }
                className="bg-card"
                placeholder="0-20"
              />
            </div>
          </div>

          {/* Select Inputs */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                <Sprout className="h-3.5 w-3.5 text-primary" />
                Toprak Türü
              </Label>
              <Select
                value={formData.toprakTuru}
                onValueChange={(value) => setFormData({ ...formData, toprakTuru: value })}
              >
                <SelectTrigger className="bg-card">
                  <SelectValue placeholder="Toprak seçin..." />
                </SelectTrigger>
                <SelectContent>
                  {TOPRAK_TURLERI.map((toprak) => (
                    <SelectItem key={toprak} value={toprak}>
                      {toprak}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                <Leaf className="h-3.5 w-3.5 text-primary" />
                Mahsul Türü
              </Label>
              <Select
                value={formData.mahsulTuru}
                onValueChange={(value) => setFormData({ ...formData, mahsulTuru: value })}
              >
                <SelectTrigger className="bg-card">
                  <SelectValue placeholder="Mahsul seçin..." />
                </SelectTrigger>
                <SelectContent>
                  {MAHSUL_TURLERI.map((mahsul) => (
                    <SelectItem key={mahsul} value={mahsul}>
                      {mahsul}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                <MapPin className="h-3.5 w-3.5 text-destructive" />
                Şehir
              </Label>
              <Select
                value={formData.sehir}
                onValueChange={(value) => setFormData({ ...formData, sehir: value })}
              >
                <SelectTrigger className="bg-card">
                  <SelectValue placeholder="Şehir seçin..." />
                </SelectTrigger>
                <SelectContent>
                  {SEHIRLER.map((sehir) => (
                    <SelectItem key={sehir} value={sehir}>
                      {sehir}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button
            onClick={handlePredict}
            disabled={!isFormValid || isAnimating}
            className="w-full h-12 text-base font-semibold bg-primary text-primary-foreground hover:bg-primary/90 transition-all duration-200"
            size="lg"
          >
            {isAnimating ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                Random Forest (100 ağaç) analiz ediyor...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <TreePine className="h-4 w-4" />
                Tahmin Et
              </span>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Result Display */}
      <Card className="lg:col-span-2 border-border/60 shadow-sm">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-lg font-semibold text-foreground">
            <Leaf className="h-5 w-5 text-primary" />
            Tahmin Sonucu
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!result && !isAnimating && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                <Sprout className="h-8 w-8 text-muted-foreground" />
              </div>
              <p className="text-sm text-muted-foreground">
                Parametreleri girin ve tahmin butonuna basın.
              </p>
            </div>
          )}

          {isAnimating && (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="mb-4 h-16 w-16 animate-pulse rounded-full bg-primary/20 flex items-center justify-center">
                <TreePine className="h-8 w-8 text-primary animate-bounce" />
              </div>
              <p className="text-sm text-muted-foreground animate-pulse">
                100 karar ağacı oylama yapıyor...
              </p>
            </div>
          )}

          {result && !isAnimating && (
            <div className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
              {/* Algorithm Badge */}
              <div className="flex items-center gap-2 rounded-lg bg-secondary/50 border border-border/40 px-3 py-2">
                <TreePine className="h-4 w-4 text-primary" />
                <span className="text-xs font-medium text-foreground">{result.algorithm}</span>
                <span className="text-xs text-muted-foreground">|</span>
                <BarChart3 className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">
                  {`Model Doğruluğu: %${result.modelAccuracy}`}
                </span>
              </div>

              {/* Main Result */}
              <div className="rounded-xl bg-primary/10 border border-primary/20 p-6 text-center">
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">
                  Önerilen Gübre 
                </p>
                <p className="text-3xl font-bold text-primary mb-1">
                  {result.gubreIsmi}
                </p>
                <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-primary/20 px-3 py-1">
                  <span className="h-2 w-2 rounded-full bg-primary" />
                  <span className="text-sm font-medium text-primary">
                    {`%${result.confidence} Güven (${result.confidence > 70 ? "Yüksek" : result.confidence > 40 ? "Orta" : "Düşük"})`}
                  </span>
                </div>
              </div>

              {/* Description */}
              <div className="rounded-lg bg-muted/50 p-4">
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1.5">
                  Gübre Bilgisi
                </p>
                <p className="text-sm text-foreground leading-relaxed">
                  {GUBRE_ACIKLAMALARI[result.gubreIsmi] || "Bu gübre hakkında detaylı bilgi bulunmamaktadır."}
                </p>
              </div>

              {/* Voting Results from All Trees */}
              {result.topMatches.length > 1 && (
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-3">
                    Karar Ağacı Oylama Sonuçları
                  </p>
                  <div className="space-y-2">
                    {result.topMatches.map((match, index) => (
                      <div
                        key={match.gubre}
                        className="flex items-center justify-between rounded-lg border border-border/60 bg-card p-3"
                      >
                        <div className="flex items-center gap-3">
                          <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${index === 0 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                            {index + 1}
                          </span>
                          <span className="text-sm font-medium text-foreground">{match.gubre}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-24 overflow-hidden rounded-full bg-muted">
                            <div
                              className={`h-full rounded-full transition-all duration-700 ${index === 0 ? "bg-primary" : "bg-muted-foreground/40"}`}
                              style={{ width: `${Math.round(match.score * 100)}%` }}
                            />
                          </div>
                          <span className="text-xs font-semibold text-muted-foreground w-10 text-right">
                            {`%${Math.round(match.score * 100)}`}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

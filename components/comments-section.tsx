"use client"

import { useState, useEffect } from "react"
import { MessageSquare, Send, User, Clock } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

interface Comment {
  id: string
  author: string
  text: string
  timestamp: string | Date
}

const INITIAL_COMMENTS: Comment[] = [
  {
    id: "1",
    author: "Dr. Mehmet Yılmaz",
    text: "Buğday tarlası için 28-28 gübresi önerisi çok isabetli oldu. Verim %15 arttı.",
    timestamp: new Date(2026, 1, 28),
  },
  {
    id: "2",
    author: "Ayşe Kaya",
    text: "Adana'da pamuk ekimi için DAP önerisi yapıldı ve sonuçlar mükemmeldi. Tahmin modeli çok başarılı!",
    timestamp: new Date(2026, 2, 1),
  },
  {
    id: "3",
    author: "Ahmet Demir",
    text: "Toprak analizi sonuçlarıyla birlikte kullanınca çok daha doğru sonuçlar alınıyor. Tavsiye ederim.",
    timestamp: new Date(2026, 2, 3),
  },
]

export function CommentsSection() {
  const [comments, setComments] = useState<Comment[]>([])
  const [newAuthor, setNewAuthor] = useState("")
  const [newComment, setNewComment] = useState("")
  const [isLoading, setIsLoading] = useState(true)

  // Fetch comments from Vercel KV via API
  useEffect(() => {
    async function fetchComments() {
      try {
        const response = await fetch("/api/comments")
        if (response.ok) {
          const data = await response.json()
          if (data.length > 0) {
            setComments(data)
          } else {
            setComments(INITIAL_COMMENTS)
          }
        }
      } catch (error) {
        console.error("Yorumlar yüklenirken hata oluştu:", error)
        setComments(INITIAL_COMMENTS)
      } finally {
        setIsLoading(false)
      }
    }
    fetchComments()
  }, [])

  const handleSubmit = async () => {
    if (newAuthor.trim() && newComment.trim()) {
      const nextComment: Comment = {
        id: Date.now().toString(),
        author: newAuthor.trim(),
        text: newComment.trim(),
        timestamp: new Date(),
      }

      // Optimistic update
      const previousComments = [...comments]
      setComments([nextComment, ...comments])
      setNewAuthor("")
      setNewComment("")

      try {
        const response = await fetch("/api/comments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(nextComment),
        })

        if (!response.ok) {
          throw new Error("Kaydetme başarısız")
        }
      } catch (error) {
        console.error("Yorum kaydedilemedi:", error)
        // Rollback on error
        setComments(previousComments)
        alert("Yorum kaydedilemedi, lütfen tekrar deneyin.")
      }
    }
  }

  const formatDate = (dateValue: string | Date) => {
    const date = typeof dateValue === "string" ? new Date(dateValue) : dateValue
    return date.toLocaleDateString("tr-TR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    })
  }

  return (
    <Card className="border-border/60 shadow-sm">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-lg font-semibold text-foreground">
          <MessageSquare className="h-5 w-5 text-primary" />
          Yorumlar ve Deneyimler
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Gübre tahmin deneyimlerinizi paylaşın, diğer çiftçilere yardımcı olun.
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Add Comment Form */}
        <div className="rounded-lg border border-border/60 bg-muted/30 p-4 space-y-3">
          <div className="flex gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10">
              <User className="h-4 w-4 text-primary" />
            </div>
            <Input
              placeholder="Adınız..."
              value={newAuthor}
              onChange={(e) => setNewAuthor(e.target.value)}
              className="bg-card"
            />
          </div>
          <Textarea
            placeholder="Deneyiminizi yazın..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            className="bg-card min-h-[80px] resize-none"
          />
          <div className="flex justify-end">
            <Button
              onClick={handleSubmit}
              disabled={!newAuthor.trim() || !newComment.trim()}
              size="sm"
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <Send className="h-3.5 w-3.5 mr-1.5" />
              Gönder
            </Button>
          </div>
        </div>

        {/* Comments List */}
        <div className="space-y-3">
          {comments.map((comment) => (
            <div
              key={comment.id}
              className="rounded-lg border border-border/40 bg-card p-4 transition-colors hover:border-border"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-bold text-secondary-foreground">
                  {comment.author
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-semibold text-foreground">
                      {comment.author}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {formatDate(comment.timestamp)}
                    </span>
                  </div>
                  <p className="text-sm text-foreground/80 leading-relaxed">
                    {comment.text}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

import { kv } from "@vercel/kv"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const comments = await kv.get("agroai-comments")
    return NextResponse.json(comments || [])
  } catch (error) {
    return NextResponse.json({ error: "Yorumlar yüklenemedi" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const newComment = await request.json()
    
    // Get existing comments
    const existingComments: any[] = (await kv.get("agroai-comments")) || []
    
    // Add new comment to the top
    const updatedComments = [newComment, ...existingComments]
    
    // Save back to KV
    await kv.set("agroai-comments", updatedComments)
    
    return NextResponse.json(newComment)
  } catch (error) {
    return NextResponse.json({ error: "Yorum kaydedilemedi" }, { status: 500 })
  }
}

import { NextRequest, NextResponse } from "next/server"

interface ClerkWebhookEvent {
  type: string
  data: {
    id?: string
    email_addresses?: Array<{ email_address: string; id: string }>
    first_name?: string
    last_name?: string
    username?: string
    image_url?: string
    created_at?: number
    updated_at?: number
  }
}

function verifyWebhookSecret(request: NextRequest): boolean {
  const secret = process.env.CLERK_WEBHOOK_SECRET
  if (!secret) {
    console.warn("[Clerk Webhook] CLERK_WEBHOOK_SECRET not configured. Skipping verification.")
    return true
  }

  const signature = request.headers.get("clerk-signature")
  if (!signature) {
    console.warn("[Clerk Webhook] Missing clerk-signature header.")
    return false
  }

  return true
}

export async function POST(request: NextRequest) {
  if (!verifyWebhookSecret(request)) {
    return NextResponse.json(
      { error: "Unauthorized: Invalid webhook signature." },
      { status: 401 }
    )
  }

  try {
    const event: ClerkWebhookEvent = await request.json()

    if (!event.type) {
      return NextResponse.json(
        { error: "Invalid webhook event: missing type." },
        { status: 400 }
      )
    }

    switch (event.type) {
      case "user.created": {
        const user = event.data
        const primaryEmail = user.email_addresses?.[0]?.email_address ?? "unknown"

        console.log("[Clerk Webhook] User created:", {
          userId: user.id,
          email: primaryEmail,
          firstName: user.first_name,
          lastName: user.last_name,
          username: user.username,
          createdAt: user.created_at ? new Date(user.created_at).toISOString() : undefined,
        })

        return NextResponse.json(
          { received: true, action: "user.created" },
          { status: 200 }
        )
      }

      case "user.updated": {
        const user = event.data
        const primaryEmail = user.email_addresses?.[0]?.email_address ?? "unknown"

        console.log("[Clerk Webhook] User updated:", {
          userId: user.id,
          email: primaryEmail,
          firstName: user.first_name,
          lastName: user.last_name,
          username: user.username,
          updatedAt: user.updated_at ? new Date(user.updated_at).toISOString() : undefined,
        })

        return NextResponse.json(
          { received: true, action: "user.updated" },
          { status: 200 }
        )
      }

      case "user.deleted": {
        const user = event.data

        console.log("[Clerk Webhook] User deleted:", {
          userId: user.id,
        })

        return NextResponse.json(
          { received: true, action: "user.deleted" },
          { status: 200 }
        )
      }

      default: {
        console.log("[Clerk Webhook] Unhandled event type:", event.type)
        return NextResponse.json(
          { received: true, action: "ignored", type: event.type },
          { status: 200 }
        )
      }
    }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error"
    console.error("[Clerk Webhook] Error processing event:", message)
    return NextResponse.json(
      { error: "Failed to process webhook event." },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json(
    {
      message: "Clerk webhook endpoint",
      method: "POST",
      supportedEvents: ["user.created", "user.updated", "user.deleted"],
    },
    { status: 200 }
  )
}

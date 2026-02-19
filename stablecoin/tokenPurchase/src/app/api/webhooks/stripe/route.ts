import { NextResponse } from "next/server";

// In production, verify Stripe webhook signature:
// import Stripe from "stripe";
// const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
// const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

export async function POST(request: Request) {
  try {
    const body = await request.text();

    // In production:
    // const sig = request.headers.get("stripe-signature")!;
    // const event = stripe.webhooks.constructEvent(body, sig, webhookSecret);
    //
    // if (event.type === "payment_intent.succeeded") {
    //   const paymentIntent = event.data.object;
    //   const walletAddress = paymentIntent.metadata.walletAddress;
    //   const amount = paymentIntent.amount / 100; // cents → EUR
    //   // Trigger mint...
    // }

    console.log("Webhook received:", body.substring(0, 100));

    return NextResponse.json({ received: true });
  } catch (err: unknown) {
    console.error("Webhook error:", err);
    return NextResponse.json({ error: "Webhook failed" }, { status: 400 });
  }
}

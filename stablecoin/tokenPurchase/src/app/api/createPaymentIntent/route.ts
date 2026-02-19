import { NextResponse } from "next/server";

// In production, use: import Stripe from "stripe";
// const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(request: Request) {
  try {
    const { amount, walletAddress } = await request.json();

    if (!amount || amount <= 0) {
      return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
    }
    if (!walletAddress) {
      return NextResponse.json({ error: "Wallet address required" }, { status: 400 });
    }

    // In production, create a real Stripe PaymentIntent:
    // const paymentIntent = await stripe.paymentIntents.create({
    //   amount: Math.round(amount * 100), // Stripe expects cents
    //   currency: "eur",
    //   metadata: { walletAddress },
    // });
    // return NextResponse.json({ clientSecret: paymentIntent.client_secret });

    // Demo mode: simulate a payment intent
    const paymentIntentId = `pi_demo_${Date.now()}`;
    return NextResponse.json({
      paymentIntentId,
      clientSecret: `${paymentIntentId}_secret_demo`,
      amount,
      walletAddress,
    });
  } catch (err: unknown) {
    console.error("createPaymentIntent error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

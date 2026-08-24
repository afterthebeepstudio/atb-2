/* ============================================================
   /api/create-payment  — Vercel serverless function
   ------------------------------------------------------------
   This is the ONLY place your Square ACCESS TOKEN (secret key)
   should ever live. Never put it in a front-end file.

   Deploy this project on Vercel (or Netlify — see README.md for
   the small adjustments that needs) and set these as
   Environment Variables in your project settings, NOT in this
   file:

     SQUARE_ACCESS_TOKEN   — from Square Developer Dashboard
     SQUARE_LOCATION_ID    — same value you put in js/booking.js
     SQUARE_ENV            — "sandbox" while testing, "production" to go live

   Install the Square SDK before deploying:
     npm install square

   This function:
     1. Receives the card token + booking details from booking.js
     2. Charges the deposit amount via Square's Payments API
     3. (Optional, marked below) appends the date to
        data/availability.json so it's greyed out for future
        visitors — wire this to a real database once you're
        past a handful of bookings a month.
   ============================================================ */

const { Client, Environment } = require("square");
const crypto = require("crypto");

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const { sourceId, amount, currency, note, customer, booking } = req.body || {};

  if (!sourceId || !amount || !currency) {
    res.status(400).json({ error: "Missing sourceId, amount, or currency." });
    return;
  }

  const client = new Client({
    accessToken: process.env.SQUARE_ACCESS_TOKEN,
    environment:
      process.env.SQUARE_ENV === "production" ? Environment.Production : Environment.Sandbox,
  });

  try {
    const response = await client.paymentsApi.createPayment({
      sourceId,
      idempotencyKey: crypto.randomUUID(),
      amountMoney: {
        amount: BigInt(amount), // amount is in the smallest currency unit (cents)
        currency,
      },
      locationId: process.env.SQUARE_LOCATION_ID,
      note,
      buyerEmailAddress: customer?.email,
    });

    // -------------------------------------------------------
    // OPTIONAL: mark the date as booked once payment succeeds.
    // A flat-file write like this works for low volume but is
    // NOT safe against two people booking the same date at the
    // exact same moment. For real concurrency protection, move
    // availability to a database (Vercel Postgres, Supabase,
    // Airtable, etc.) and do a check-and-set inside this same
    // request before charging the card.
    // -------------------------------------------------------
    // const fs = require("fs");
    // const path = require("path");
    // const filePath = path.join(process.cwd(), "data", "availability.json");
    // const data = JSON.parse(fs.readFileSync(filePath, "utf8"));
    // data.bookedDates.push(booking.date);
    // fs.writeFileSync(filePath, JSON.stringify(data, null, 2));

    // -------------------------------------------------------
    // OPTIONAL: send yourself + the customer a confirmation
    // email here via your email provider of choice (Resend,
    // Postmark, SendGrid...). Not included by default since it
    // needs its own API key.
    // -------------------------------------------------------

    res.status(200).json({
      success: true,
      paymentId: response.result.payment.id,
      booking,
    });
  } catch (err) {
    console.error(err);
    const message =
      err?.errors?.[0]?.detail || err.message || "Payment failed. Please try again.";
    res.status(402).json({ error: message });
  }
};

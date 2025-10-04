// server.js - Donation backend

const express = require("express");
const Stripe = require("stripe");
const bodyParser = require("body-parser");
const cors = require("cors");

const app = express();

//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;



app.use(bodyParser.json());
app.use(cors());

// Donation endpoint
app.post("/create-donation", async (req, res) => {
  try {
    const { recurring, amount, firstName, lastName, email, note } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ error: "Invalid amount" });
    }

    if (recurring) {
      const customer = await stripe.customers.create({
        name: `${firstName} ${lastName}`,
        email,
        metadata: { note }
      });

      const subscription = await stripe.subscriptions.create({
        customer: customer.id,
        items: [
          {
            price_data: {
              currency: "usd",
              product: "prod_yourProductId", // create a "Donation" product in Stripe dashboard
              unit_amount: Math.round(amount * 100),
              recurring: { interval: "month" }
            }
          }
        ],
        payment_behavior: "default_incomplete",
        expand: ["latest_invoice.payment_intent"]
      });

      res.json({ clientSecret: subscription.latest_invoice.payment_intent.client_secret });
    } else {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100),
        currency: "usd",
        receipt_email: email,
        metadata: { firstName, lastName, note }
      });

      res.json({ clientSecret: paymentIntent.client_secret });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// Start server
app.listen(3000, () => console.log("✅ Server running on port 3000"));

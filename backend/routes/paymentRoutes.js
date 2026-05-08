const express = require("express");
const Razorpay = require("razorpay");

const router = express.Router();

// 🔴 TEST KEY lagao (real wali nahi)
const razorpay = new Razorpay({
  key_id: "rzp_test_1234567890",      // 👈 temporary test key
  key_secret: "test_secret_123456"    // 👈 temporary test secret
});

// ✅ Create Order (MOCK - for development without real Razorpay credentials)
router.post("/create-order", async (req, res) => {
  try {
    const { amount } = req.body;

    console.log("👉 Amount received:", amount);

    if (!amount || amount <= 0) {
      return res.status(400).send("Invalid amount");
    }

    // 🔄 MOCK ORDER RESPONSE (development mode)
    const mockOrder = {
      id: `order_${Date.now()}`,
      entity: "order",
      amount: Math.round(amount * 100), // paisa
      amount_paid: 0,
      amount_due: Math.round(amount * 100),
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
      status: "created",
      attempts: 0,
      notes: {},
      created_at: Math.floor(Date.now() / 1000)
    };

    console.log("✅ Mock Order created:", mockOrder);

    res.json(mockOrder);

  } catch (err) {
    console.log("❌ ERROR:", err);
    res.status(500).json({
      error: err.message,
      details: err.toString()
    });
  }
});

// ✅ Verify Payment (MOCK - for development)
router.post("/verify-payment", async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    console.log("✅ Payment verified:", {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    });

    res.json({ 
      success: true, 
      message: "Payment verified successfully" 
    });

  } catch (err) {
    console.log("❌ Verification ERROR:", err);
    res.status(500).json({
      error: err.message
    });
  }
});

module.exports = router;
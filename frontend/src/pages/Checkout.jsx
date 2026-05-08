import { useState, useContext } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";

const Checkout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser } = useContext(AuthContext);

  const { cartItems = [], total = 0 } = location.state || {};
  const [payment, setPayment] = useState("online");

  const handlePayment = async () => {
    if (payment === "cod") {
      await axios.post("http://localhost:3000/orders/place", {
        user_id: currentUser.id,
        items: cartItems,
        total,
        payment_method: "COD"
      });

      navigate("/order_confirmation");
    } else {
      const { data } = await axios.post("http://localhost:3000/payment/create-order", {
        amount: total
      });

      const options = {
        key: "rzp_test_1234567890",
        amount: data.amount,
        currency: "INR",
        order_id: data.id,

        handler: async function (response) {
          await axios.post("http://localhost:3000/payment/verify-payment", response);

          await axios.post("http://localhost:3000/orders/place", {
            user_id: currentUser.id,
            items: cartItems,
            total,
            payment_method: "ONLINE"
          });

          navigate("/order_confirmation");
        }
      };

      if (!window.Razorpay) {
        alert("Razorpay checkout SDK failed to load. Please refresh the page.");
        return;
      }

      const rzp = new window.Razorpay(options);
      rzp.open();
    }
  };

  return (
    <div style={{ maxWidth: "500px", margin: "auto", padding: "20px" }}>
      <h2 style={{ textAlign: "center", color: "#b33" }}>Checkout</h2>

      {/* 🧾 Order Summary */}
      <div style={{ marginTop: "20px" }}>
        <h4>Order Summary</h4>

        {cartItems.map((item) => (
          <div key={item.cart_id} style={{ display: "flex", justifyContent: "space-between" }}>
            <span>{item.name} x {item.quantity}</span>
            <span>₹{(item.price * item.quantity).toFixed(2)}</span>
          </div>
        ))}

        <hr />
        <h3 style={{ color: "#b33" }}>Total Amount: ₹{total.toFixed(2)}</h3>
      </div>

      {/* 💳 Payment Dropdown */}
      <div style={{ marginTop: "20px" }}>
        <h4>Payment Method</h4>

        <select
          value={payment}
          onChange={(e) => setPayment(e.target.value)}
          style={{
            width: "100%",
            padding: "10px",
            fontSize: "16px",
            borderRadius: "6px",
            border: "1px solid #ccc"
          }}
        >
          <option value="online">Razorpay (Card/UPI/Netbanking)</option>
          <option value="cod">Cash on Delivery</option>
        </select>

        <p style={{ marginTop: "10px", fontSize: "14px", color: "green" }}>
          ✔ Secure payment via Razorpay
        </p>
      </div>

      {/* 💰 PAY BUTTON */}
      <button
        onClick={handlePayment}
        style={{
          width: "100%",
          marginTop: "20px",
          padding: "12px",
          backgroundColor: "#d89b3c",
          border: "none",
          color: "white",
          fontSize: "18px",
          borderRadius: "6px",
          cursor: "pointer"
        }}
      >
        Pay ₹{total.toFixed(2)}
      </button>
    </div>
  );
};

export default Checkout;
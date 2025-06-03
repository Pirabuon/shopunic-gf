/* components/cart/Cart.js */
"use client"; // Mark as Client Component to use useContext
import React, { useContext } from "react";
import { CartContext } from "./CartContext"; // Adjust path: relative to components/cart/
import Link from "next/link";

const IMAGE_BASE_URL =
  "https://orange-wolf-342633.hostingersite.com/assets/images/";

export default function Cart() {
  const { cart, increment, decrement, removeItem, totalPrice, totalItems } =
    useContext(CartContext);

  if (cart.length === 0) {
    return (
      <div>
        <div>
          <div
            style={{
              marginTop: "20px",
              fontSize: "18px",
              color: "rgb(51, 51, 51)",
              padding: "20px",
              border: "1px solid rgb(221, 221, 221)",
              borderRadius: "8px",
              textAlign: "center",
            }}
          >
            Your cart is empty
            <div className="secondary-buttons">
              <Link href="/categories">Nos catégories</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="prod_single_card_holder">
      <h2>Your Cart</h2>
      {cart.map((item, index) => (
        <div key={index} className="prod_single_card">
          {item.image && (
            <img
              src={`${IMAGE_BASE_URL}${item.image}`}
              alt={item.name}
              style={{ width: 80, marginRight: 15 }}
            />
          )}
          <div style={{ flex: 1 }}>
            <h3>{item.name}</h3>
            <div>
              {item.options &&
                Object.entries(item.options).map(([choiceId, option]) => (
                  <div key={choiceId}>
                    <strong>{choiceId}:</strong> {option}
                  </div>
                ))}
            </div>
            <p>€{(item.price * item.quantity).toFixed(2)}</p>
          </div>
          <div>
            <button className="remove" onClick={() => removeItem(index)}>
              x
            </button>
            <div className="prod_qts_control">
              <button onClick={() => decrement(index)}>-</button>
              <span style={{ margin: "0 10px" }}>{item.quantity}</span>
              <button onClick={() => increment(index)}>+</button>
            </div>
          </div>
        </div>
      ))}
      <div className="ckdetails">
        <h3>
          Total: <span>€{totalPrice.toFixed(2)}</span>
        </h3>
        <h3>
          Total ({cart.length} items): <span>€{totalPrice.toFixed(2)}</span>
        </h3>
        <h3>
          Total ({totalItems} products): <span>€{totalPrice.toFixed(2)}</span>
        </h3>
      </div>
    </div>
  );
}

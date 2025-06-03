"use client";

import React, { useEffect, useState, useMemo, useContext } from "react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { CartContext } from "../../../components/CartContext";
import { fetchSingleProduct } from "../../../lib/api";
import SuccessPopup from "../../../components/SuccessPopup";

const IMAGE_BASE_URL =
  "https://orange-wolf-342633.hostingersite.com/uploads/products/";

export default function ProductPage({ initialProduct }) {
  const router = useRouter();
  const { id } = useParams();
  const { addToCart } = useContext(CartContext);
  const [product, setProduct] = useState(initialProduct);
  const [quantity, setQuantity] = useState(1);
  const [selectedOptions, setSelectedOptions] = useState({});
  const [showPopup, setShowPopup] = useState(false);

  useEffect(() => {
    if (!id) return;
    if (!initialProduct || initialProduct.error) {
      fetchSingleProduct(id).then((data) => {
        setProduct(data);
        if (data?.choices?.length > 0) {
          const initialOptions = {};
          data.choices.forEach((choice) => {
            initialOptions[choice.id] = choice.options[0];
          });
          setSelectedOptions(initialOptions);
        }
      });
    } else if (initialProduct?.choices?.length > 0) {
      const initialOptions = {};
      initialProduct.choices.forEach((choice) => {
        initialOptions[choice.id] = choice.options[0];
      });
      setSelectedOptions(initialOptions);
    }
  }, [id, initialProduct]);

  const increment = () => setQuantity((q) => q + 1);
  const decrement = () => setQuantity((q) => (q > 1 ? q - 1 : 1));

  const handleOptionChange = (choiceId, option) => {
    setSelectedOptions((prev) => ({
      ...prev,
      [choiceId]: option,
    }));
  };

  const calculateTotalPrice = useMemo(() => {
    if (!product) return "0.00";
    let basePrice = parseFloat(product.product?.price) || 0;
    let optionsTotal = 0;
    product.choices?.forEach((choice) => {
      const selectedOption = selectedOptions[choice.id];
      const index = choice.options.indexOf(selectedOption);
      if (index !== -1) {
        optionsTotal += parseFloat(choice.prices[index]) || 0;
      }
    });
    return ((basePrice + optionsTotal) * quantity).toFixed(2);
  }, [product, selectedOptions, quantity]);

  const handleAddToCart = () => {
    if (!product?.product) return;
    addToCart(product, quantity, selectedOptions);
    setShowPopup(true);
  };

  if (!product) return <div>Loading product...</div>;
  if (product.error) return <div>Error: {product.error}</div>;

  return (
    <div className="product-detail-container">
      <div className="product-image">
        {product.images?.length > 0 ? (
          product.images.map((img, i) => (
            <img
              key={i}
              src={`${IMAGE_BASE_URL}${img}`}
              alt={`Image ${i}`}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = `${IMAGE_BASE_URL}missing.png`;
              }}
            />
          ))
        ) : (
          <img
            src={`${IMAGE_BASE_URL}missing.png`}
            alt="Missing"
            style={{ width: 100 }}
          />
        )}
      </div>

      <div className="product-info">
        <h1>{product.product.product_name}</h1>
        <p className="description">{product.product.description}</p>
        <p className="price">Base Price: €{product.product.price}</p>
        <p className="total-price">
          Total: €{calculateTotalPrice} ({quantity} x €{product.product.price})
        </p>

        {/* Options */}
        {product.choices?.map((choice) => (
          <div key={choice.id} className="product-option-group">
            <h4>{choice.name}</h4>
            {choice.style === "radio" ? (
              choice.options.map((opt, i) => {
                const selected = selectedOptions[choice.id] === opt;
                return (
                  <button
                    key={i}
                    onClick={() => handleOptionChange(choice.id, opt)}
                    className={`option-btn ${selected ? "selected" : ""}`}
                  >
                    {choice.icons?.[i] && (
                      <img
                        src={choice.icons[i]}
                        alt={opt}
                        className="option-icon"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = `${IMAGE_BASE_URL}missing.png`;
                        }}
                      />
                    )}
                    <span>{opt}</span> (€{choice.prices[i]})
                  </button>
                );
              })
            ) : (
              <select
                onChange={(e) => handleOptionChange(choice.id, e.target.value)}
                value={selectedOptions[choice.id]}
              >
                {choice.options.map((opt, i) => (
                  <option key={i} value={opt}>
                    {opt} (€{choice.prices[i]})
                  </option>
                ))}
              </select>
            )}
          </div>
        ))}
        <div className="prod_add_options">
          <div className="prod_qts_control">
            <button onClick={decrement} style={{ marginRight: 10 }}>
              -
            </button>
            <span>{quantity}</span>
            <button onClick={increment} style={{ marginLeft: 10 }}>
              +
            </button>
          </div>
          <div className="prod_add_to_cart_single">
            <button onClick={handleAddToCart} className="">
              Add to Cart
            </button>
          </div>
        </div>
      </div>

      {showPopup && (
        <SuccessPopup
          productName={product.product.product_name}
          choices={selectedOptions}
          onClose={() => setShowPopup(false)}
        />
      )}
    </div>
  );
}

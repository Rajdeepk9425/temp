import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./Invoice.css";
import { getJson } from "../../services/storageService";

function Invoice() {
  const navigate = useNavigate();
  const { orderId } = useParams();
  const loggedUser = useMemo(
    () => JSON.parse(localStorage.getItem("loggedUser")),
    []
  );

  const [order, setOrder] = useState(null);

  useEffect(() => {
    if (!loggedUser) {
      alert("Please login first");
      navigate("/user-login");
      return;
    }

    const orders = getJson("orders", []);
    const o = orders.find((x) => String(x.id) === String(orderId));
    if (!o) {
      alert("Invoice not found");
      navigate("/orders");
      return;
    }

    // buyer can view own, admin can view all
    if (loggedUser.role !== "admin" && o.buyerEmail !== loggedUser.email) {
      alert("Access denied");
      navigate("/");
      return;
    }

    setOrder(o);
  }, [loggedUser, navigate, orderId]);

  if (!order) return null;

  const taxRate = 0.0;
  const tax = Math.round(order.amount * taxRate * 100) / 100;
  const total = Math.round((order.amount + tax) * 100) / 100;

  return (
    <div className="page-content center-page">
      <div className="invoice-wrap">
        <div className="invoice-top">
          <div>
            <h2 className="invoice-title">INVOICE</h2>
            <div className="muted">Invoice ID: {order.invoiceId}</div>
            <div className="muted">Order ID: {order.id}</div>
            <div className="muted">Date: {order.createdAt}</div>
          </div>

          <div className="invoice-actions no-print">
            <button className="small-btn" onClick={() => window.print()}>
              PRINT / SAVE PDF
            </button>
            <button className="small-btn" onClick={() => navigate("/orders")}>
              BACK
            </button>
          </div>
        </div>

        <div className="invoice-grid">
          <div className="box">
            <div className="box-title">Bill To</div>
            <div>{order.buyerEmail}</div>
            <div className="muted">{order.shippingAddress}</div>
          </div>

          <div className="box">
            <div className="box-title">Seller</div>
            <div>{order.sellerEmail}</div>
          </div>
        </div>

        <table className="invoice-table">
          <thead>
            <tr>
              <th>Description</th>
              <th>Qty</th>
              <th>Unit Price</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{order.itemName}</td>
              <td>1</td>
              <td>₹ {order.amount}</td>
              <td className="right">₹ {order.amount}</td>
            </tr>
          </tbody>
        </table>

        <div className="totals">
          <div className="row">
            <div className="muted">Subtotal</div>
            <div>₹ {order.amount}</div>
          </div>
          <div className="row">
            <div className="muted">Tax</div>
            <div>₹ {tax}</div>
          </div>
          <div className="row total">
            <div>Total</div>
            <div>₹ {total}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Invoice;


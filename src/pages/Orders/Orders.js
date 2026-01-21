import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Orders.css";
import { getJson, setJson } from "../../services/storageService";

function Orders() {
  const navigate = useNavigate();
  const loggedUser = useMemo(
    () => JSON.parse(localStorage.getItem("loggedUser")),
    []
  );

  const [won, setWon] = useState([]);
  const [orders, setOrders] = useState([]);
  const [shipping, setShipping] = useState({});

  useEffect(() => {
    if (!loggedUser) {
      alert("Please login first");
      navigate("/user-login");
      return;
    }
    if (loggedUser.role !== "buyer") {
      alert("Orders are available for buyers");
      navigate("/");
      return;
    }

    const users = getJson("users", []);
    const me = users.find(
      (u) => String(u.email).toLowerCase() === String(loggedUser.email).toLowerCase()
    );
    if (me?.address) {
      setShipping((s) => ({ ...s, address: me.address }));
    }
  }, [loggedUser, navigate]);

  useEffect(() => {
    const interval = setInterval(() => {
      const auctions = getJson("auctions", []);
      const now = new Date();
      const ended = auctions
        .map((a) => {
          if (a.status === "Ongoing" && new Date(a.endDate) <= now) {
            return { ...a, status: "Ended" };
          }
          return a;
        })
        .filter((a) => a.status === "Ended" || a.status === "Closed");

      const mine = ended.filter(
        (a) => String(a.highestBidder) === String(loggedUser?.email)
      );
      setWon(mine);

      const os = getJson("orders", []);
      setOrders(os.filter((o) => o.buyerEmail === loggedUser?.email));
    }, 1500);

    return () => clearInterval(interval);
  }, [loggedUser]);

  const createOrder = (auction) => {
    const current = getJson("orders", []);
    const exists = current.some(
      (o) => o.auctionId === auction.id && o.buyerEmail === loggedUser.email
    );
    if (exists) {
      alert("Order already created");
      return;
    }

    const address =
      shipping[auction.id]?.trim() || shipping.address?.trim() || "";
    if (!address) {
      alert("Please enter shipping address");
      return;
    }

    const orderId = Date.now();
    const invoiceId = `INV-${orderId}`;

    const order = {
      id: orderId,
      invoiceId,
      auctionId: auction.id,
      itemName: auction.name,
      amount: Number(auction.highestBid || auction.startPrice || 0),
      sellerEmail: auction.seller,
      buyerEmail: loggedUser.email,
      status: "Placed",
      shippingAddress: address,
      createdAt: new Date().toLocaleString(),
    };

    const nextOrders = [...current, order];
    setJson("orders", nextOrders);

    const invoices = getJson("invoices", []);
    invoices.push({
      id: invoiceId,
      orderId,
      createdAt: order.createdAt,
    });
    setJson("invoices", invoices);

    alert("Order Created");
  };

  const goInvoice = (order) => {
    navigate(`/invoice/${order.id}`);
  };

  return (
    <div className="page-content">
      <div className="table-container">
        <h2 className="page-heading">MY ORDERS</h2>

        <div className="orders-split">
          <div className="panel">
            <h3 className="panel-title">Won Auctions (Create Order)</h3>

            {won.length === 0 ? (
              <p className="no-data">You have not won any auctions yet</p>
            ) : (
              won.map((a) => {
                const already = orders.some((o) => o.auctionId === a.id);
                return (
                  <div key={a.id} className="order-card">
                    <div className="order-card-top">
                      <div>
                        <div className="order-item">{a.name}</div>
                        <div className="order-meta">
                          Seller: <span>{a.seller}</span>
                        </div>
                      </div>
                      <div className="order-price">₹ {a.highestBid}</div>
                    </div>

                    {already ? (
                      <div className="already">Order already created</div>
                    ) : (
                      <>
                        <input
                          type="text"
                          placeholder="Shipping Address"
                          value={shipping[a.id] ?? shipping.address ?? ""}
                          onChange={(e) =>
                            setShipping((s) => ({
                              ...s,
                              [a.id]: e.target.value,
                            }))
                          }
                        />
                        <button
                          className="submit-btn"
                          onClick={() => createOrder(a)}
                        >
                          CREATE ORDER
                        </button>
                      </>
                    )}
                  </div>
                );
              })
            )}
          </div>

          <div className="panel">
            <h3 className="panel-title">My Order History</h3>

            {orders.length === 0 ? (
              <p className="no-data">No orders yet</p>
            ) : (
              <table className="auction-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Item</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Invoice</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td>{o.id}</td>
                      <td>{o.itemName}</td>
                      <td className="price">₹ {o.amount}</td>
                      <td>{o.status}</td>
                      <td>
                        <button
                          className="small-btn"
                          onClick={() => goInvoice(o)}
                        >
                          VIEW
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Orders;


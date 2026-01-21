import React, { useEffect, useState } from "react";
import "./LiveAuctions.css";

function LiveAuctions() {
  const [auctions, setAuctions] = useState([]);
  const [bidAmounts, setBidAmounts] = useState({});

  const loggedUser = JSON.parse(localStorage.getItem("loggedUser"));

  // 🔁 RAPID AUTO UPDATE (EVERY 2 SECONDS)
  useEffect(() => {
    const interval = setInterval(() => {
      const allAuctions = JSON.parse(localStorage.getItem("auctions")) || [];
      const now = new Date();

      // 🔥 AUTO END AUCTIONS
      const updated = allAuctions.map(a => {
        if (a.status === "Ongoing" && new Date(a.endDate) <= now) {
          return { ...a, status: "Ended" };
        }
        return a;
      });

      localStorage.setItem("auctions", JSON.stringify(updated));
      setAuctions(updated.filter(a => a.status === "Ongoing"));
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const handleBidChange = (id, value) => {
    setBidAmounts({ ...bidAmounts, [id]: value });
  };

  const placeBid = (auction) => {
    if (!loggedUser) {
      alert("Please login first");
      return;
    }

    // ❌ SELLER CANNOT BID ON OWN AUCTION
    if (auction.seller === loggedUser.email) {
      alert("You cannot bid on your own auction");
      return;
    }

    // ❌ ONLY BUYERS CAN BID
    if (loggedUser.role !== "buyer") {
      alert("Only buyers can place bids");
      return;
    }

    const bidValue = Number(bidAmounts[auction.id]);

    if (!bidValue || bidValue <= auction.highestBid) {
      alert("Bid must be higher than current highest bid");
      return;
    }

    const allAuctions = JSON.parse(localStorage.getItem("auctions")) || [];

    const updatedAllAuctions = allAuctions.map(a =>
      a.id === auction.id
        ? {
            ...a,
            highestBid: bidValue,
            highestBidder: loggedUser.email,
            totalBids: a.totalBids + 1,
          }
        : a
    );

    localStorage.setItem("auctions", JSON.stringify(updatedAllAuctions));

    // 🔥 SAVE BID HISTORY
    const bids = JSON.parse(localStorage.getItem("bids")) || [];

    bids.push({
      auctionId: auction.id,
      itemName: auction.name,
      bidder: loggedUser.email,
      seller: auction.seller,
      amount: bidValue,
      time: new Date().toLocaleString(),
    });

    localStorage.setItem("bids", JSON.stringify(bids));

    setBidAmounts({ ...bidAmounts, [auction.id]: "" });
    alert("Bidding Placed Successfully");
  };

  return (
    <div className="page-content">
      <div className="table-container">
        <h2 className="page-heading">LIVE AUCTIONS</h2>

        <table className="auction-table">
          <thead>
            <tr>
              <th>Item Name</th>
              <th>Category</th>
              <th>Image</th>
              <th>Starting Price</th>
              <th>Current Highest Bid</th>
              <th>Total Bids</th>
              <th>End Date</th>
              <th>Country</th>
              <th>Seller</th>
              <th>Bid</th>
            </tr>
          </thead>

          <tbody>
            {auctions.map(a => {
              const isSeller = loggedUser?.email === a.seller;
              const isBuyer = loggedUser?.role === "buyer";

              return (
                <tr key={a.id}>
                  <td>{a.name}</td>
                  <td>{a.category}</td>

                  <td>
                    {a.image ? (
                      <img
                        src={a.image}
                        alt={a.name}
                        className="auction-img"
                      />
                    ) : (
                      "No Image"
                    )}
                  </td>

                  <td>{a.startPrice}</td>
                  <td className="price">{a.highestBid}</td>
                  <td>{a.totalBids}</td>
                  <td>{a.endDate}</td>
                  <td>{a.country}</td>
                  <td>{a.seller}</td>

                  <td>
                    {isSeller ? (
                      <span className="disabled-text">
                        Cannot bid on own item
                      </span>
                    ) : !isBuyer ? (
                      <span className="disabled-text">
                        Buyers only
                      </span>
                    ) : (
                      <>
                        <input
                          type="number"
                          placeholder="Enter bid"
                          value={bidAmounts[a.id] || ""}
                          onChange={(e) =>
                            handleBidChange(a.id, e.target.value)
                          }
                        />
                        <button
                          className="bid-btn"
                          onClick={() => placeBid(a)}
                        >
                          PLACE BID
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default LiveAuctions;

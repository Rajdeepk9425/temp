import React, { useEffect, useState } from "react";
import "./MyBidding.css";

function MyBidding() {
  const [myBids, setMyBids] = useState([]);
  const loggedUser = JSON.parse(localStorage.getItem("loggedUser"));

  useEffect(() => {
    if (!loggedUser) return;

    const interval = setInterval(() => {
      const bids = JSON.parse(localStorage.getItem("bids")) || [];
      const auctions = JSON.parse(localStorage.getItem("auctions")) || [];
      const now = new Date();

      const userBids = bids
        .filter(b => b.bidder === loggedUser.email)
        .map(b => {
          const auction = auctions.find(a => a.id === b.auctionId);

          if (!auction) return null;

          // 🔥 AUTO STATUS
          let status = auction.status;
          if (status === "Ongoing" && new Date(auction.endDate) <= now) {
            status = "Ended";
          }

          // 🔥 RESULT
          let result = "Applied";
          if (status === "Ended" || status === "Closed") {
            result =
              auction.highestBidder === loggedUser.email
                ? "Won"
                : "Lost";
          }

          return {
            itemName: auction.name,
            category: auction.category,
            startPrice: auction.startPrice,
            bidAmount: b.amount,
            endDate: auction.endDate,
            country: auction.country,
            status,
            result,
          };
        })
        .filter(Boolean);

      setMyBids(userBids);
    }, 2000); // 🔁 refresh every 2 seconds

    return () => clearInterval(interval);
  }, [loggedUser]);

  return (
    <div className="page-content">
      <div className="table-container">
        <h2 className="page-heading">MY BIDDING HISTORY</h2>

        {myBids.length === 0 ? (
          <p className="no-data">No bidding history available</p>
        ) : (
          <table className="auction-table">
            <thead>
              <tr>
                <th>Item Name</th>
                <th>Category</th>
                <th>Starting Price</th>
                <th>My Bid</th>
                <th>End Date</th>
                <th>Country</th>
                <th>Status</th>
                <th>Result</th>
              </tr>
            </thead>

            <tbody>
              {myBids.map((bid, index) => (
                <tr key={index}>
                  <td>{bid.itemName}</td>
                  <td>{bid.category}</td>
                  <td>{bid.startPrice}</td>
                  <td className="price">{bid.bidAmount}</td>
                  <td>{bid.endDate}</td>
                  <td>{bid.country}</td>

                  <td>
                    <span className={`status ${bid.status.toLowerCase()}`}>
                      {bid.status}
                    </span>
                  </td>

                  <td className={bid.result.toLowerCase()}>
                    {bid.result}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default MyBidding;

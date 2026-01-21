import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Home.css";

function Home() {
  const navigate = useNavigate();
  const [liveAuctions, setLiveAuctions] = useState([]);
  const [now, setNow] = useState(new Date());

  // ⏱️ CLOCK (for live countdown)
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // 🔄 LOAD LIVE AUCTIONS
  useEffect(() => {
    const interval = setInterval(() => {
      const auctions = JSON.parse(localStorage.getItem("auctions")) || [];

      const running = auctions.filter(
        a => a.status === "Ongoing" && new Date(a.endDate) > new Date()
      );

      setLiveAuctions(running);
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  // ⏱️ COUNTDOWN FORMAT
  const getTimeLeft = (endDate) => {
    const diff = new Date(endDate) - now;
    if (diff <= 0) return "Ended";

    const mins = Math.floor(diff / 60000);
    const secs = Math.floor((diff % 60000) / 1000);

    return `${mins}m ${secs}s`;
  };

  return (
    <>
      {/* ================= HERO ================= */}
      <div className="hero">
        <div className="hero-overlay">
          <h1 className="hero-title">ONLINE AUCTION SYSTEM</h1>
          <p className="hero-subtitle">
            Bid Smart • Buy Fast • Sell Easy
          </p>

          <div className="hero-buttons">
            <button
              className="btn primary"
              onClick={() => navigate("/user-login")}
            >
              USER LOGIN
            </button>

            <button
              className="btn secondary"
              onClick={() => navigate("/register")}
            >
              REGISTER
            </button>
          </div>
        </div>
      </div>

      {/* ================= LIVE BIDS ================= */}
      <div className="live-section">
        <h2 className="live-title">🔥 Current Running Bids</h2>

        {liveAuctions.length === 0 ? (
          <p className="no-live">No live auctions available</p>
        ) : (
          <div className="live-scroll">
            {liveAuctions.map(item => {
              const timeLeft = getTimeLeft(item.endDate);
              const isEndingSoon =
                new Date(item.endDate) - now < 60000; // 1 min

              return (
                <div
                  key={item.id}
                  className={`live-card ${
                    isEndingSoon ? "ending-soon" : ""
                  }`}
                  onClick={() => navigate("/live-auctions")}
                >
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="live-img"
                    />
                  )}

                  <h3>{item.name}</h3>

                  <p className="price">₹ {item.highestBid}</p>

                  <p className="bidder">
                    Bidder:
                    <br />
                    <span>{item.highestBidder}</span>
                  </p>

                  <p className="countdown">
                    ⏳ {timeLeft}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}

export default Home;

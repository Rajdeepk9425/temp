import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./UserLogin.css";
import { getJson } from "../../services/storageService";

function UserLogin() {
  const navigate = useNavigate();

  const [user, setUser] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setUser({ ...user, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!user.email || !user.password) {
      alert("Invalid Login");
      return;
    }

    /* ================= ADMIN LOGIN ================= */
    if (user.email === "admin@gmail.com" && user.password === "admin123") {
      localStorage.setItem(
        "loggedUser",
        JSON.stringify({
          email: user.email,
          role: "admin",
        })
      );
      localStorage.setItem("role", "admin"); // legacy checks

      alert("Admin Login Successful");
      navigate("/admin-home");
      return;
    }

    /* ================= SELLER LOGIN ================= */
    const sellers = getJson("sellers", []);
    const isSeller = sellers.find(
      (s) =>
        String(s.email).toLowerCase() === String(user.email).toLowerCase() &&
        String(s.password) === String(user.password)
    );

    if (isSeller) {
      localStorage.setItem(
        "loggedUser",
        JSON.stringify({
          email: user.email,
          role: "seller",
        })
      );
      localStorage.setItem("role", "seller"); // legacy checks

      alert("Seller Login Successful");
      navigate("/post-auction");
      return;
    }

    /* ================= BUYER LOGIN (DEFAULT) ================= */
    const users = getJson("users", []);
    const isBuyer = users.find(
      (u) =>
        String(u.email).toLowerCase() === String(user.email).toLowerCase() &&
        String(u.password) === String(user.password)
    );

    if (!isBuyer) {
      alert("Invalid Email or Password");
      return;
    }

    localStorage.setItem(
      "loggedUser",
      JSON.stringify({
        email: user.email,
        role: "buyer",
      })
    );
    localStorage.setItem("role", "buyer"); // legacy checks

    alert("User Login Successful");
    navigate("/user-home");
  };

  return (
    <div className="center-page">
      <form className="form-box large-form" onSubmit={handleSubmit}>
        <h2 className="form-title">USER LOGIN</h2>

        <input
          type="email"
          name="email"
          placeholder="Email"
          onChange={handleChange}
          required
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          onChange={handleChange}
          required
        />

        <button type="submit" className="submit-btn">
          SUBMIT
        </button>
      </form>
    </div>
  );
}

export default UserLogin;

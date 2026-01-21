import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./RegisterSeller.css";

function RegisterSeller() {
  const navigate = useNavigate();
  const role = localStorage.getItem("role");

  useEffect(() => {
    if (role !== "admin") {
      alert("Access Denied");
      navigate("/");
    }
  }, [role, navigate]);

  const [seller, setSeller] = useState({
    name: "",
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setSeller({ ...seller, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const sellers = JSON.parse(localStorage.getItem("sellers")) || [];
    sellers.push({ ...seller, role: "seller" });
    localStorage.setItem("sellers", JSON.stringify(sellers));

    alert("Seller Registered Successfully");
    navigate("/admin-home");
  };

  return (
    <div className="center-page">
      <form className="form-box large-form" onSubmit={handleSubmit}>
        <h2 className="form-title">REGISTER SELLER</h2>

        <input
          type="text"
          name="name"
          placeholder="Seller Name"
          onChange={handleChange}
          required
        />

        <input
          type="email"
          name="email"
          placeholder="Seller Email"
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
          REGISTER SELLER
        </button>
      </form>
    </div>
  );
}

export default RegisterSeller;

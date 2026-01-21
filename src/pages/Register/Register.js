import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Register.css";
import { getJson, setJson } from "../../services/storageService";

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    mobile: "",
    address: "",
    password: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleRegister = (e) => {
    e.preventDefault();

    const users = getJson("users", []);
    const exists = users.some(
      (u) => String(u.email).toLowerCase() === String(form.email).toLowerCase()
    );

    if (exists) {
      alert("Email already registered. Please login.");
      navigate("/user-login");
      return;
    }

    const newUser = {
      id: Date.now(),
      role: "buyer",
      name: form.name,
      email: form.email,
      mobile: form.mobile,
      address: form.address,
      password: form.password,
      profilePic: "",
      time: new Date().toLocaleString(),
    };

    setJson("users", [...users, newUser]);

    alert("Registration Success");

    // Optional: redirect to login page
    navigate("/user-login");
  };

  return (
    <div className="page-content center-page">
      <form className="form-box large-form" onSubmit={handleRegister}>
        <h2 className="form-title">New User Registration</h2>

        <input
          type="text"
          name="name"
          placeholder="Enter Your Name"
          value={form.name}
          onChange={handleChange}
          required
        />

        <input
          type="email"
          name="email"
          placeholder="Enter Your Email"
          value={form.email}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="mobile"
          placeholder="Enter Your Mobile No"
          value={form.mobile}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="address"
          placeholder="Enter Your Address"
          value={form.address}
          onChange={handleChange}
          required
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          value={form.password}
          onChange={handleChange}
          required
        />

        <button type="submit" className="submit-btn">
          REGISTER
        </button>
      </form>
    </div>
  );
}

export default Register;

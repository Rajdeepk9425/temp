import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Profile.css";
import { getJson, setJson, upsertBy } from "../../services/storageService";

function Profile() {
  const navigate = useNavigate();
  const loggedUser = useMemo(
    () => JSON.parse(localStorage.getItem("loggedUser")),
    []
  );

  const [profile, setProfile] = useState({
    name: "",
    email: loggedUser?.email || "",
    mobile: "",
    address: "",
    profilePic: "",
  });

  const [pw, setPw] = useState({ oldPassword: "", newPassword: "" });

  useEffect(() => {
    if (!loggedUser) {
      alert("Please login first");
      navigate("/user-login");
      return;
    }

    const users = getJson("users", []);
    const u = users.find(
      (x) => String(x.email).toLowerCase() === String(loggedUser.email).toLowerCase()
    );

    if (u) {
      setProfile({
        name: u.name || "",
        email: u.email || loggedUser.email,
        mobile: u.mobile || "",
        address: u.address || "",
        profilePic: u.profilePic || "",
      });
    } else {
      // for sellers/admins who don't exist in `users`
      setProfile((p) => ({ ...p, email: loggedUser.email }));
    }
  }, [loggedUser, navigate]);

  const onChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const onPic = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setProfile((p) => ({ ...p, profilePic: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const saveProfile = (e) => {
    e.preventDefault();

    const users = getJson("users", []);
    const updated = upsertBy(
      users,
      (u) => String(u.email).toLowerCase() === String(profile.email).toLowerCase(),
      {
        id: Date.now(),
        role: loggedUser.role || "buyer",
        ...profile,
      }
    );
    setJson("users", updated);
    alert("Profile Updated");
  };

  const changePassword = (e) => {
    e.preventDefault();
    if (!pw.oldPassword || !pw.newPassword) {
      alert("Enter old and new password");
      return;
    }

    // buyer password in users; seller password in sellers; admin fixed
    if (loggedUser.role === "admin") {
      alert("Admin password is fixed in this demo");
      return;
    }

    if (loggedUser.role === "seller") {
      const sellers = getJson("sellers", []);
      const sIdx = sellers.findIndex(
        (s) => String(s.email).toLowerCase() === String(loggedUser.email).toLowerCase()
      );
      if (sIdx === -1) {
        alert("Seller record not found");
        return;
      }
      if (String(sellers[sIdx].password) !== String(pw.oldPassword)) {
        alert("Old password is incorrect");
        return;
      }
      const next = [...sellers];
      next[sIdx] = { ...next[sIdx], password: pw.newPassword };
      setJson("sellers", next);
      setPw({ oldPassword: "", newPassword: "" });
      alert("Password Updated");
      return;
    }

    const users = getJson("users", []);
    const idx = users.findIndex(
      (u) => String(u.email).toLowerCase() === String(loggedUser.email).toLowerCase()
    );
    if (idx === -1) {
      alert("User record not found");
      return;
    }
    if (String(users[idx].password) !== String(pw.oldPassword)) {
      alert("Old password is incorrect");
      return;
    }
    const next = [...users];
    next[idx] = { ...next[idx], password: pw.newPassword };
    setJson("users", next);
    setPw({ oldPassword: "", newPassword: "" });
    alert("Password Updated");
  };

  return (
    <div className="page-content center-page">
      <div className="profile-grid">
        <form className="form-box large-form" onSubmit={saveProfile}>
          <h2 className="form-title">MY PROFILE</h2>

          <div className="profile-pic-row">
            <div className="avatar">
              {profile.profilePic ? (
                <img src={profile.profilePic} alt="Profile" />
              ) : (
                <div className="avatar-fallback">No Photo</div>
              )}
            </div>

            <div className="avatar-actions">
              <label className="file-label">
                Change Profile Pic
                <input type="file" accept="image/*" onChange={onPic} />
              </label>
            </div>
          </div>

          <input
            type="text"
            name="name"
            placeholder="Name"
            value={profile.name}
            onChange={onChange}
            required
          />

          <input type="email" value={profile.email} disabled />

          <input
            type="text"
            name="mobile"
            placeholder="Mobile"
            value={profile.mobile}
            onChange={onChange}
          />

          <input
            type="text"
            name="address"
            placeholder="Address"
            value={profile.address}
            onChange={onChange}
          />

          <button type="submit" className="submit-btn">
            SAVE PROFILE
          </button>
        </form>

        <form className="form-box large-form" onSubmit={changePassword}>
          <h2 className="form-title">CHANGE PASSWORD</h2>

          <input
            type="password"
            placeholder="Old Password"
            value={pw.oldPassword}
            onChange={(e) => setPw({ ...pw, oldPassword: e.target.value })}
            required
          />

          <input
            type="password"
            placeholder="New Password"
            value={pw.newPassword}
            onChange={(e) => setPw({ ...pw, newPassword: e.target.value })}
            required
          />

          <button type="submit" className="submit-btn">
            UPDATE PASSWORD
          </button>
        </form>
      </div>
    </div>
  );
}

export default Profile;


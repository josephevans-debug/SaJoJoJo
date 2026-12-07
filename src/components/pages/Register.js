import React, { useState } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";

function RegisterPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const navigate = useNavigate();
  const { state } = useLocation();

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      await axios.post("/api/register", { username, password });
      navigate("/login", { state: { ...state, registered: true, username } });
    } catch (error) {
      setMessage(error.response?.data?.error || "Registration failed");
      setIsError(true);
    }
  };

  return (
    <div className="RegisterPage">
      <h1>Sign up</h1>
      {message && <p className={isError ? "Errormsg" : "Successmsg"}>{message}</p>}
      <form onSubmit={handleSubmit}>
        <label>
          Username
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </label>
        <label>
          Password
          <input
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <button type="submit">Sign up</button>
        <button type="button" className="Switchbtn" onClick={() => navigate("/login", { state })}>
          Log in
        </button>
      </form>
    </div>
  );
}

export default RegisterPage;

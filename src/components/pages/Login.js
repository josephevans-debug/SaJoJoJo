import React, { useState } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";

function LoginPage({ onLogin }) {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [username, setUsername] = useState(state?.username ?? "");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState(state?.registered ? "Account created. Log in to continue." : "");
  const [isError, setIsError] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      const response = await axios.post("/api/login", { username, password });
      onLogin(response.data);
      navigate(state?.from || "/", { replace: true });
    } catch {
      setMessage("Login failed");
      setIsError(true);
    }
  };

  return (
    <div className="LoginPage">
      <form onSubmit={handleSubmit}>
        <label>
          Username:
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </label>
        <label>
          Password:
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <input type="submit" value="Log In" />
        <input type="button" value="Sign up" onClick={() => navigate("/register", { state })} />
      </form>
      {message && <p style={{ color: isError ? "red" : "lightgreen" }}>{message}</p>}
    </div>
  );
}

export default LoginPage;

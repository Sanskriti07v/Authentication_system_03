import { useState } from "react";
import "./App.css";

function App() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [message, setMessage] = useState("");
  const [role, setRole] = useState("");

  const handleLogin = async () => {
    try {
      const response = await fetch("http://localhost:3000/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();
      if (response.ok) {
        setToken(data.token);
        const decoded = JSON.parse(atob(data.token.split(".")[1]));
        setRole(decoded.role);
        setMessage(`Logged in as ${decoded.username} (${decoded.role})`);
      } else {
        setMessage(data.message || "Login failed");
      }
    } catch (error) {
      setMessage("Error: Unable to connect to server");
    }
  };

  const accessRoute = async (endpoint) => {
    if (!token) {
      setMessage("Please log in first.");
      return;
    }

    try {
      const response = await fetch(`http://localhost:3000/${endpoint}`, {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await response.json();
      if (response.ok) setMessage(JSON.stringify(data, null, 2));
      else setMessage(data.message || "Access denied");
    } catch (error) {
      setMessage("Error: Unable to reach server");
    }
  };

  return (
    <div className="container">
      <h1>Role-Based Access Control</h1>
      <div className="card">
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button onClick={handleLogin}>Login</button>
      </div>

      {token && (
        <div className="routes">
          <h3>Access Routes</h3>
          <button onClick={() => accessRoute("admin-dashboard")}>
            Admin Dashboard
          </button>
          <button onClick={() => accessRoute("moderator-panel")}>
            Moderator Panel
          </button>
          <button onClick={() => accessRoute("user-profile")}>
            User Profile
          </button>
        </div>
      )}

      <pre className="message">{message}</pre>
    </div>
  );
}

export default App;

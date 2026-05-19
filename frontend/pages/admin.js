import { useState } from "react";
import API from "../services/api";

export default function Admin() {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const submitFeed = async () => {
    if (!message.trim()) return;

    try {
      setLoading(true);

      await API.post("/feed", {
        message,
      });

      setMessage("");
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>Admin Page</h1>

      <input
        type="text"
        placeholder="Enter message"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        style={{
          padding: "10px",
          width: "300px",
        }}
      />

      <button
        onClick={submitFeed}
        disabled={loading}
        style={{
          marginLeft: "10px",
          padding: "10px",
        }}
      >
        {loading ? "Adding..." : "Add Feed"}
      </button>
    </div>
  );
}

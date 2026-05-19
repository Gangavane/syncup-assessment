import { useEffect, useState } from "react";
import API from "../services/api";
import { io } from "socket.io-client";

const socket = io("http://localhost:5000", {
  reconnection: true,
  reconnectionAttempts: 5,
});

export default function Home() {
  const [feeds, setFeeds] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchFeeds = async () => {
    try {
      const res = await API.get("/feed");
      setFeeds(res.data.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeeds();

    socket.off("new-feed");

    socket.on("new-feed", (newFeed) => {
      setFeeds((prev) => [newFeed, ...prev]);
    });

    return () => {
      socket.off("new-feed");
    };
  }, []);

  if (loading) return <h2>Loading...</h2>;

  return (
    <div style={{ padding: "20px" }}>
      <h1>Realtime Feed</h1>

      {feeds.map((feed) => (
        <div
          key={feed._id}
          style={{
            border: "1px solid #ccc",
            marginBottom: "10px",
            padding: "10px",
          }}
        >
          <p>{feed.message}</p>
        </div>
      ))}
    </div>
  );
}

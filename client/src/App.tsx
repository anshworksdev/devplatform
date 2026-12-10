import { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL;

type Health = { status: string; database: string };

function App() {
  const [health, setHealth] = useState<Health | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API_URL}/api/health`)
      .then((res) => res.json())
      .then(setHealth)
      .catch(() => setError("Could not reach the server"));
  }, []);

  return (
    <div style={{ padding: 24, fontFamily: "sans-serif" }}>
      <h1>Dev Platform</h1>
      {error && <p>{error}</p>}
      {health && (
        <p>
          Server: {health.status} | Database: {health.database}
        </p>
      )}
      {!health && !error && <p>Checking server...</p>}
    </div>
  );
}

export default App;
      
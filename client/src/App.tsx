import { useEffect, useState } from "react";
import { Routes, Route, Link } from "react-router-dom";
import Home from "./pages/Home";
import About from "./pages/About";
import api from "./lib/api";

type Health = { status: string; database: string };

function App() {
  const [health, setHealth] = useState<Health | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/api/health")
      .then((res) => setHealth(res.data))
      .catch(() => setError("Could not reach the server"));
  }, []);

  return (
    <>
      <nav className="p-4">
        <Link to="/">Home</Link>
        {" | "}
        <Link to="/about">About</Link>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
      </Routes>

      <div className="p-6">
        <h1 className="text-4xl font-bold">Dev Platform</h1>

        {error && <p>{error}</p>}

        {health && (
          <p>
            Server: {health.status} | Database: {health.database}
          </p>
        )}

        {!health && !error && <p>Checking server...</p>}
      </div>
    </>
  );
}

export default App;

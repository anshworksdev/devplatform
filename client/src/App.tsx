import { useEffect, useState } from "react";
import Home from "./pages/Home";
import About from "./pages/About";
import Login from "./pages/Login";
import api from "./lib/api";
import { Routes, Route, Link, useNavigate } from "react-router-dom";
import { useAuth } from "./hooks/useAuth";
import Profile from "./pages/Profile";
import ProtectedRoute from "./components/ProtectedRoute";
import Register from "./pages/Register";
import PublicProfile from "./pages/PublicProfile";
import Explore from "./pages/Explore";

type Health = { status: string; database: string };

function App() {
  const [health, setHealth] = useState<Health | null>(null);
  const [error, setError] = useState("");
  const { user, logout, loading } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  useEffect(() => {
    api
      .get("/api/health")
      .then((res) => setHealth(res.data))
      .catch(() => setError("Could not reach the server"));
  }, []);

  return (
    <>
      <nav className="p-4 flex items-center gap-4">
        <Link to="/">Home</Link>
        <Link to="/about">About</Link>
        <Link to="/explore">Explore</Link>

        {!loading &&
          (user ? (
            <>
              <span className="ml-auto">@{user.username}</span>

              <button onClick={handleLogout} className="rounded-lg bg-red-600 px-4 py-2 text-white">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          ))}
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/profile" element={<Profile />} />
        </Route>

        <Route path="/profile/:username" element={<PublicProfile />} />

        <Route path="/explore" element={<Explore />} />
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

import Discover from "./pages/Discover";
import Home from "./pages/Home";
import About from "./pages/About";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import PublicProfile from "./pages/PublicProfile";
import Explore from "./pages/Explore";

import ProtectedRoute from "./components/ProtectedRoute";

import { Routes, Route, Link, useNavigate } from "react-router-dom";

import { useAuth } from "./hooks/useAuth";

function App() {
  const { user, logout, loading } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <>
      <nav className="p-4 flex flex-wrap items-center gap-4 border-b">
        <Link to="/">Home</Link>
        <Link to="/about">About</Link>
        <Link to="/explore">Explore</Link>

        {!loading &&
          (user ? (
            <>
              <Link to="/discover">Discover</Link>
              <Link to="/profile" className="ml-auto hover:text-cyan-600">
                @{user.username}
              </Link>

              <button onClick={handleLogout} className="rounded-lg bg-red-600 px-4 py-2 text-white">
                Logout
              </button>
            </>
          ) : (
            <div className="ml-auto flex items-center gap-4">
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </div>
          ))}
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/discover" element={<Discover />} />
          <Route path="/profile" element={<Profile />} />
        </Route>

        <Route path="/profile/:username" element={<PublicProfile />} />

        <Route path="/explore" element={<Explore />} />

        <Route
          path="*"
          element={
            <div className="p-6 text-center">
              <h1 className="text-2xl font-bold">Page not found</h1>

              <Link to="/" className="text-cyan-600 inline-block mt-4">
                Go back home
              </Link>
            </div>
          }
        />
      </Routes>
    </>
  );
}

export default App;

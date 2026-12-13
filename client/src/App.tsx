import { CodeXml, Compass, Users, HeartHandshake, LogOut } from "lucide-react";
import { Button } from "./components/ui/button";
import Matches from "./pages/Matches";
import Discover from "./pages/Discover";
import Home from "./pages/Home";
import About from "./pages/About";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import PublicProfile from "./pages/PublicProfile";
import Explore from "./pages/Explore";

import ProtectedRoute from "./components/ProtectedRoute";

import { Routes, Route, Link, NavLink, Navigate, Outlet, useNavigate } from "react-router-dom";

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
      <nav className="site-nav" aria-label="Main">
        <Link className="brand" to="/"><CodeXml />BuildMate</Link>
        <div className="site-links">
          <NavLink to="/explore"><Users />Explore</NavLink>
          {user && <NavLink to="/discover"><Compass />Discover</NavLink>}
          {user && <NavLink to="/matches"><HeartHandshake />Matches</NavLink>}
          <NavLink to="/about">About</NavLink>
        </div>
        {!loading && (user ? (
          <div className="account">
            <NavLink to="/profile">@{user.username}</NavLink>
            <Button variant="outline" aria-label="Log out" title="Log out" onClick={handleLogout}><LogOut /></Button>
          </div>
        ) : (
          <div className="account">
            <Link to="/login">Log in</Link>
            <Button asChild><Link to="/register">Join free</Link></Button>
          </div>
        ))}
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route element={
          loading ? <p className="p-6" role="status">Checking session...</p>
            : user ? <Navigate to="/" replace /> : <Outlet />
        }>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path="/matches" element={<Matches />} />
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

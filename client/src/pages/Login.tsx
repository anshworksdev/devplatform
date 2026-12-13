import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await login(username, password);
      navigate("/");
    } catch {
      setError("Login failed. Please check your credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md space-y-5 rounded-2xl border border-slate-200 bg-white shadow-xl p-8"
      >
        <h1 className="text-3xl font-bold">Welcome back</h1>

        {error && <p className="text-red-700">{error}</p>}

        <input
          type="text"
          aria-label="Username" placeholder="Username"
          autoComplete="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3"
          required
        />

        <input
          type="password"
          aria-label="Password" placeholder="Password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3"
          required
        />

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-indigo-600 p-3 font-semibold text-white disabled:opacity-50"
        >
          {submitting ? "Logging in..." : "Login"}
        </button>
        <p className="text-center text-slate-600">
          New here? <Link className="text-indigo-700" to="/register">Create an account</Link>
        </p>
      </form>
    </div>
  );
};

export default Login;

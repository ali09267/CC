import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

import { useUser } from "../UserContext";
import "../styles/AuthPage.css";

export default function LoginPage() {
  const { login, currentUser, loading } = useUser();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  if (loading) return <p>Loading...</p>;

  if (currentUser) return <Navigate to="/" replace />;

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      await login(form.email.trim(), form.password);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-brand">
          <span className="auth-brand-mark">cg</span>
          <span>Campus Gig</span>
        </div>

        <div className="auth-heading">
          <span className="auth-eyebrow">WELCOME BACK</span>
          <h1>Good to see you again.</h1>
          <p>
            Log in to discover opportunities and continue building your campus
            reputation.
          </p>
        </div>

        {error && (
          <div className="auth-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="auth-field">
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              type="email"
              name="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              name="password"
              placeholder="Enter your password"
              value={form.password}
              onChange={handleChange}
              autoComplete="current-password"
              required
            />
          </div>

          <button type="submit" className="auth-submit" disabled={saving}>
            {saving ? "Logging in..." : "Log in"}
            <span aria-hidden="true">↗</span>
          </button>
        </form>

        <p className="auth-switch">
          Don't have an account?
          <Link to="/register"> Create one</Link>
        </p>

        <Link to="/" className="auth-back">
          ← Back to Browse Gigs
        </Link>
      </section>

      <aside className="auth-aside">
        <span className="auth-aside-kicker">YOUR CAMPUS. YOUR COMMUNITY.</span>

        <h2>
          Skills shared.
          <br />
          <span>Opportunities created.</span>
        </h2>

        <p>
          Connect with students, discover collaborations, and turn your skills
          into opportunities.
        </p>

        <div className="auth-aside-points">
          <span>✦ Find your people</span>
          <span>↗ Build your reputation</span>
          <span>+ Learn something new</span>
        </div>
      </aside>
    </main>
  );
}

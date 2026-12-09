import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

import { useUser } from "../UserContext";
import "../styles/AuthPage.css";

const initialForm = {
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
  major: "",
  semester: "",
  bio: "",
  skills: "",
};

export default function RegisterPage() {
  const { register, currentUser, loading } = useUser();
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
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

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    const semester = Number(form.semester);

    if (!Number.isInteger(semester) || semester < 1 || semester > 12) {
      setError("Semester must be between 1 and 12.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      password: form.password,
      major: form.major.trim(),
      semester,
      bio: form.bio.trim(),
      skills: form.skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean),
    };

    setSaving(true);

    try {
      await register(payload);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="auth-page auth-register-page">
      <section className="auth-card auth-register-card">
        <div className="auth-brand">
          <span className="auth-brand-mark">cg</span>
          <span>Campus Gig</span>
        </div>

        <div className="auth-heading">
          <span className="auth-eyebrow">JOIN THE COMMUNITY</span>
          <h1>Create your account.</h1>
          <p>
            Set up your student account and start sharing your skills with other
            students.
          </p>
        </div>

        {error && (
          <div className="auth-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="auth-form-grid">
            <div className="auth-field">
              <label htmlFor="name">Full name</label>
              <input
                id="name"
                name="name"
                placeholder="Your full name"
                value={form.name}
                onChange={handleChange}
                autoComplete="name"
                maxLength={100}
                required
              />
            </div>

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
                placeholder="At least 8 characters"
                value={form.password}
                onChange={handleChange}
                autoComplete="new-password"
                minLength={8}
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="confirmPassword">Confirm password</label>
              <input
                id="confirmPassword"
                type="password"
                name="confirmPassword"
                placeholder="Re-enter password"
                value={form.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="major">Major / Department</label>
              <input
                id="major"
                name="major"
                placeholder="Software Engineering"
                value={form.major}
                onChange={handleChange}
                maxLength={100}
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="semester">Semester</label>
              <input
                id="semester"
                type="number"
                name="semester"
                placeholder="e.g. 7"
                min="1"
                max="12"
                value={form.semester}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="auth-field">
            <label htmlFor="bio">Short introduction (optional)</label>
            <textarea
              id="bio"
              name="bio"
              rows="3"
              placeholder="Tell other students about yourself..."
              value={form.bio}
              onChange={handleChange}
              maxLength={500}
            />
          </div>

          <div className="auth-field">
            <label htmlFor="skills">Your skills</label>
            <input
              id="skills"
              name="skills"
              placeholder="React, Python, UI Design"
              value={form.skills}
              onChange={handleChange}
            />
            <span className="auth-hint">
              Separate your skills using commas.
            </span>
          </div>

          <button type="submit" className="auth-submit" disabled={saving}>
            {saving ? "Creating account..." : "Create account"}
            <span aria-hidden="true">↗</span>
          </button>
        </form>

        <p className="auth-switch">
          Already have an account?
          <Link to="/login"> Log in</Link>
        </p>

        <Link to="/" className="auth-back">
          ← Back to Browse Gigs
        </Link>
      </section>

      <aside className="auth-aside">
        <span className="auth-aside-kicker">YOUR CAMPUS. YOUR COMMUNITY.</span>

        <h2>
          Your skills have
          <br />
          <span>somewhere to grow.</span>
        </h2>

        <p>
          Whether you want to earn, learn, exchange skills, or help others,
          Campus Gig brings students together.
        </p>

        <div className="auth-aside-points">
          <span>✦ Offer your expertise</span>
          <span>↗ Discover opportunities</span>
          <span>+ Build your reputation</span>
        </div>
      </aside>
    </main>
  );
}

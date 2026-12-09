import { Link, NavLink, useNavigate } from "react-router-dom";
import { useUser } from "../UserContext";
import "../styles/Navbar.css";

export default function Navbar() {
  const { currentUser, logout, loading } = useUser();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate("/", { replace: true });
    }
  };

  const navLinkClass = ({ isActive }) =>
    `campus-nav-link${isActive ? " active" : ""}`;

  return (
    <header className="campus-navbar-wrapper">
      <nav className="campus-navbar" aria-label="Main navigation">
        <Link to="/" className="campus-brand" aria-label="Campus Gig home">
          <span className="campus-brand-mark" aria-hidden="true">
            cg
          </span>
          <span className="campus-brand-name">Campus Gig</span>
        </Link>

        <div className="campus-nav-links">
          <NavLink to="/" end className={navLinkClass}>
            Browse Gigs
          </NavLink>

          {currentUser && (
            <>
              <NavLink to="/gigs/new" className={navLinkClass}>
                Post a Gig
              </NavLink>

              <NavLink to="/applications" className={navLinkClass}>
                My Applications
              </NavLink>

              <NavLink
                to={`/profile/${currentUser.id}`}
                className={navLinkClass}
              >
                My Profile
              </NavLink>
            </>
          )}
        </div>

        <div className="campus-nav-actions">
          {loading ? (
            <span className="campus-nav-user">Loading...</span>
          ) : currentUser ? (
            <>
              <span className="campus-nav-user" title={currentUser.name}>
                {currentUser.name}
              </span>

              <button
                type="button"
                className="campus-nav-cta campus-nav-cta--secondary"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="campus-nav-link">
                Login
              </Link>

              <Link to="/register" className="campus-nav-cta">
                Get started <span aria-hidden="true">↗</span>
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}

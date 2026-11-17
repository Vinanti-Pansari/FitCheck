import { useEffect, useRef, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { UserIcon, LogOutIcon } from "../../assets/svgs";
import { fitcheckMark } from "../../assets";
import { trackEvent } from "../../services/analytics";
import "./Navbar.css";

const navLinkClass = ({ isActive }) => `fitcheck-nav-link ${isActive ? "active" : ""}`;

// First letters of the first two words of the name, e.g. "Vinanti Pansari" -> "VP"
const getInitials = (user) => {
  const name = (user.displayName || user.email || "").trim();
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("");
  return initials.toUpperCase() || "?";
};

const Navbar = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // While the menu is open, close it on an outside click or the Escape key
  useEffect(() => {
    if (!menuOpen) return undefined;

    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [menuOpen]);

  const handleViewProfile = () => {
    trackEvent("profile_menu_clicked");
    setMenuOpen(false);
    navigate("/profile");
  };

  const handleSignOut = async () => {
    trackEvent("sign_out");
    setMenuOpen(false);
    await signOut();
    navigate("/");
  };

  return (
    <header className="fitcheck-header">
      <span className="fitcheck-logo">
        <img src={fitcheckMark} alt="" aria-hidden="true" />
        FitCheck
      </span>

      <nav className="fitcheck-header-nav" aria-label="Main navigation">
        <NavLink to="/home" className={navLinkClass}>
          Home
        </NavLink>

        <NavLink to="/about" className={navLinkClass}>
          About Us
        </NavLink>

        <NavLink to="/contact" className={navLinkClass}>
          Contact
        </NavLink>
      </nav>

      <div className="fitcheck-account-actions">
        {user ? (
          <div className="fitcheck-account-menu" ref={menuRef}>
            <button
              type="button"
              className="fitcheck-avatar"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-label="Account menu"
              onClick={() => setMenuOpen((open) => !open)}
            >
              {getInitials(user)}
            </button>

            {menuOpen && (
              <div className="fitcheck-account-dropdown" role="menu">
                <div className="fitcheck-account-info">
                  <strong>{user.displayName || "Signed in"}</strong>
                </div>
                <div className="fitcheck-account-actions-list">
                  <button
                    type="button"
                    role="menuitem"
                    className="fitcheck-account-signout fitcheck-menu-item"
                    onClick={handleViewProfile}
                  >
                    <span className="fitcheck-menu-icon">
                      <UserIcon size={18} />
                    </span>
                    View your profile
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="fitcheck-account-signout fitcheck-menu-item"
                    onClick={handleSignOut}
                  >
                    <span className="fitcheck-menu-icon">
                      <LogOutIcon size={18} />
                    </span>
                    Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <NavLink to="/" className="fitcheck-link-secondary">
            Sign in
          </NavLink>
        )}
      </div>
    </header>
  );
};

export default Navbar;

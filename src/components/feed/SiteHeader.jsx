import { Link } from "react-router-dom";

function SiteHeader({
  isLoggedIn,
  isDarkTheme,
  navMenuOpen,
  setNavMenuOpen,
  onToggleTheme,
  onOpenAuth,
  onOpenProfile,
  onOpenPost,
  onOpenNotifications
}) {
  return (
    <header className="site-header">
      <div className="nav-wrap">
        <div className="brand">
          <div className="brand-mark">
            <i className="fa-brands fa-meetup" />
          </div>
          <div>
            <h1>Mumunity</h1>
            <p>Anonymous messages from your college community</p>
          </div>
        </div>

        <div className="nav-actions">
          {isLoggedIn && (
            <button
              className={`theme-toggle ${isDarkTheme ? "is-dark" : "is-light"}`}
              type="button"
              onClick={onToggleTheme}
              aria-label={isDarkTheme ? "Switch to light theme" : "Switch to dark theme"}
              title={isDarkTheme ? "Switch to light theme" : "Switch to dark theme"}
            >
              <i className={`theme-icon fa-solid ${isDarkTheme ? "fa-sun" : "fa-moon"}`} />
            </button>
          )}
          {!isLoggedIn && (
            <button className="login-btn" type="button" onClick={onOpenAuth}>
              Login / Sign Up
            </button>
          )}
          {isLoggedIn && (
            <button
              className="menu-toggle"
              type="button"
              aria-expanded={navMenuOpen}
              aria-controls="navMenuDropdown"
              aria-label="Open menu"
              onClick={() => setNavMenuOpen((value) => !value)}
            >
              <i className="fa-solid fa-bars" />
            </button>
          )}
          {isLoggedIn && (
            <div id="navMenuDropdown" className={`nav-menu ${navMenuOpen ? "" : "hidden"}`} role="menu">
              <button className="nav-menu-item" type="button" role="menuitem" onClick={onOpenProfile}>
                <i className="fa-regular fa-circle-user" />
                <span>Profile</span>
              </button>
              <button className="nav-menu-item" type="button" role="menuitem" onClick={onOpenPost}>
                <i className="fa-solid fa-file-pen" />
                <span>Post</span>
              </button>
              <button className="nav-menu-item" type="button" role="menuitem" onClick={onOpenNotifications}>
                <i className="fa-regular fa-bell" />
                <span>Notification</span>
              </button>
              {/* <Link className="nav-menu-item" to="/about" role="menuitem" onClick={() => setNavMenuOpen(false)}>
                <i className="fa-solid fa-circle-info" />
                <span>What is Mumunity</span>
              </Link> */}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default SiteHeader;

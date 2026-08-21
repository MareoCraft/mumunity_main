import Modal from "../common/Modal";
import StatusText from "../common/StatusText";
import { isUserBlocked, resolveBlockedMessage } from "../../models/userModel";

function AuthPanel({
  open,
  onClose,
  authTab,
  setAuthTab,
  statuses,
  loginForm,
  setLoginForm,
  signupForm,
  setSignupForm,
  verifiedSession,
  verifyStatus,
  onStartOtp,
  onResetVerification,
  onSubmitLogin,
  onSubmitSignup,
  authState,
  onLogout,
  onOpenChangePassword,
  otpBusy,
  asPage = false
}) {
  const loggedIn = authState.isLoggedIn && !!authState.user;
  const blocked = isUserBlocked(authState.user);

  const content = (
    <>
      <div className="panel-head">
        <div>
          <h3 id="authPanelTitle">Account Access</h3>
          <p>Sign up uses OTP verification once. Existing users can login with phone + password.</p>
        </div>
        {onClose && (
          <button
            className="close-btn"
            type="button"
            aria-label={asPage ? "Back" : "Close account modal"}
            onClick={onClose}
          >
            {asPage ? (<i class="fa fa-arrow-left" aria-hidden="true"></i>) : "x"}
          </button>
        )}
      </div>

      <div className="panel-body">
        <section className="auth-shell">
          {!loggedIn && (
            <div className="auth-tabs" role="tablist" aria-label="Account tabs">
              <button
                className={`auth-tab ${authTab === "login" ? "active" : ""}`}
                type="button"
                role="tab"
                aria-selected={authTab === "login"}
                onClick={() => setAuthTab("login")}
              >
                Login
              </button>
              <button
                className={`auth-tab ${authTab === "signup" ? "active" : ""}`}
                type="button"
                role="tab"
                aria-selected={authTab === "signup"}
                onClick={() => setAuthTab("signup")}
              >
                Sign Up
              </button>
            </div>
          )}

          {!loggedIn && <StatusText status={statuses.auth} />}

          {!loggedIn && authTab === "login" && (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                onSubmitLogin();
              }}
              noValidate
            >
              <div className="input-grid">
                <label>
                  Phone Number
                  <input
                    type="text"
                    inputMode="tel"
                    maxLength={16}
                    placeholder="1234567890"
                    value={loginForm.phone}
                    onChange={(event) => setLoginForm((prev) => ({ ...prev, phone: event.target.value }))}
                    required
                  />
                </label>
                <label>
                  Password
                  <input
                    type="password"
                    maxLength={64}
                    placeholder="Enter password"
                    value={loginForm.password}
                    onChange={(event) => setLoginForm((prev) => ({ ...prev, password: event.target.value }))}
                    required
                  />
                </label>
              </div>
              <div className="form-foot mt-sm">
                <StatusText status={statuses.login} />
                <button className="btn btn-brand" type="submit">
                  Login
                </button>
              </div>
            </form>
          )}

          {!loggedIn && authTab === "signup" && (
            <>
              <div className="verify-strip">
                <label>
                  Phone Number For OTP
                  <input
                    type="text"
                    inputMode="tel"
                    maxLength={16}
                    placeholder="1234567890"
                    value={signupForm.otpPhone}
                    onChange={(event) => setSignupForm((prev) => ({ ...prev, otpPhone: event.target.value }))}
                    required
                  />
                </label>
                <div className="verify-top">
                  <span className="verify-title">Step 1: Verify Mobile Number</span>
                  <span className={`verify-status ${verifyStatus.type || ""}`}>
                    {verifyStatus.message || "Not verified"}
                  </span>
                </div>
                <div className="verify-actions">
                  <button className="btn btn-brand" type="button" onClick={onStartOtp} disabled={otpBusy}>
                    Verify
                  </button>
                  <button className="btn btn-muted" type="button" onClick={onResetVerification}>
                    Reset
                  </button>
                </div>
              </div>

              {verifiedSession.isVerified && (
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    onSubmitSignup();
                  }}
                  noValidate
                >
                  <div className="input-grid">
                    <label>
                      Name
                      <input
                        type="text"
                        maxLength={60}
                        placeholder="Your full name"
                        value={signupForm.name}
                        onChange={(event) => setSignupForm((prev) => ({ ...prev, name: event.target.value }))}
                        required
                      />
                    </label>
                    <label>
                      Email
                      <input
                        type="email"
                        maxLength={100}
                        placeholder="you@example.com"
                        value={signupForm.email}
                        onChange={(event) => setSignupForm((prev) => ({ ...prev, email: event.target.value }))}
                        required
                      />
                    </label>
                    <label>
                      Password
                      <input
                        type="password"
                        maxLength={64}
                        placeholder="password..."
                        value={signupForm.password}
                        onChange={(event) => setSignupForm((prev) => ({ ...prev, password: event.target.value }))}
                        required
                      />
                    </label>
                  </div>
                  <p className="meta">Verified phone: {verifiedSession.verifiedPhone || "-"}</p>
                  <div className="form-foot">
                    <StatusText status={statuses.signup} />
                    <button className="btn btn-brand" type="submit">
                      Sign Up
                    </button>
                  </div>
                </form>
              )}
            </>
          )}

          {loggedIn && (
            <section className="profile-view" aria-live="polite">
              <p className="auth-title">User Profile</p>
              <div className="profile-grid">
                <div className="profile-item">
                  <span className="profile-label">Name</span>
                  <span className="profile-value">{authState.user?.name || "-"}</span>
                </div>
                <div className="profile-item">
                  <span className="profile-label">Email</span>
                  <span className="profile-value">{authState.user?.email || "-"}</span>
                </div>
                <div className="profile-item">
                  <span className="profile-label">Phone No.</span>
                  <span className="profile-value">{authState.user?.phone || "-"}</span>
                </div>
              </div>

              {blocked && (
                <div className="profile-blocked" role="status" aria-live="polite">
                  <p className="profile-blocked-title">Account Blocked</p>
                  <p className="profile-blocked-message">{resolveBlockedMessage(authState.user)}</p>
                </div>
              )}

              <div className="profile-actions">
                <button className="btn btn-brand profile-change-btn" type="button" onClick={onOpenChangePassword}>
                  <i class="fa-solid fa-key"></i> &nbsp;&nbsp;Change Password  
                </button>
                <button className="btn btn-muted profile-logout" type="button" onClick={onLogout}>
                  <i class="fa fa-sign-out" aria-hidden="true"></i> &nbsp;&nbsp; Logout 
                </button>
              </div>
            </section>
          )}
        </section>
      </div>
    </>
  );

  if (asPage) {
    return (
      <section className="standalone-page">
        <div className="panel-card standalone-card">{content}</div>
      </section>
    );
  }

  return (
    <Modal open={open} onClose={onClose} labelledBy="authPanelTitle">
      {content}
    </Modal>
  );
}

export default AuthPanel;

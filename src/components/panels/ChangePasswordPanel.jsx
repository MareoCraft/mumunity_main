import Modal from "../common/Modal";
import StatusText from "../common/StatusText";

function ChangePasswordPanel({
  open,
  onClose,
  form,
  setForm,
  status,
  onSubmit,
  asPage = false
}) {
  const content = (
    <>
      <div className="panel-head">
        <div>
          <h3 id="changePasswordPanelTitle">Change Password</h3>
          <p>Enter current password, then set a new one.</p>
        </div>
        {onClose && (
          <button
            className="close-btn"
            type="button"
            aria-label={asPage ? "Back" : "Close password modal"}
            onClick={onClose}
          >
            {asPage ? "<" : "x"}
          </button>
        )}
      </div>

      <div className="panel-body">
        <form
          className="change-password-form"
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit();
          }}
          noValidate
        >
          <div className="input-grid">
            <label>
              Current Password
              <input
                type="password"
                maxLength={64}
                placeholder="Enter current password"
                value={form.currentPassword}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, currentPassword: event.target.value }))
                }
                required
              />
            </label>
            <label>
              New Password
              <input
                type="password"
                maxLength={64}
                placeholder="Enter new password"
                value={form.newPassword}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, newPassword: event.target.value }))
                }
                required
              />
            </label>
            <label>
              Confirm Password
              <input
                type="password"
                maxLength={64}
                placeholder="Confirm new password"
                value={form.confirmPassword}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, confirmPassword: event.target.value }))
                }
                required
              />
            </label>
          </div>
          <div className="form-foot">
            <StatusText status={status} />
            <div className="profile-actions">
              <button className="btn btn-muted" type="button" onClick={onClose}>
                Cancel
              </button>
              <button className="btn btn-brand" type="submit">
                Update Password
              </button>
            </div>
          </div>
        </form>
      </div>
    </>
  );

  if (asPage) {
    return (
      <section className="standalone-page">
        <div className="panel-card panel-card-sm standalone-card">{content}</div>
      </section>
    );
  }

  return (
    <Modal open={open} onClose={onClose} cardClassName="panel-card-sm" labelledBy="changePasswordPanelTitle">
      {content}
    </Modal>
  );
}

export default ChangePasswordPanel;

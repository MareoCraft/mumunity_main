import { formatNotificationDate } from "../../utils/date";
import Modal from "../common/Modal";
import StatusText from "../common/StatusText";

function NotificationPanel({ open, onClose, status, loading, notifications, asPage = false }) {
  const content = (
    <>
      <div className="panel-head">
        <div>
          <h3 id="notificationPanelTitle"><i class="fa-solid fa-bell"></i> &nbsp;&nbsp; Notifications</h3>
          <p>Latest updates from your campus feed.</p>
        </div>
        {onClose && (
          <button
            className="close-btn"
            type="button"
            aria-label={asPage ? "Back" : "Close notifications modal"}
            onClick={onClose}
          >
            {asPage ? (<i class="fa fa-arrow-left" aria-hidden="true"></i>) : "x"}
          </button>
        )}
      </div>

      <div className="panel-body">
        {/* <StatusText status={status} /> */}
        {loading && (
          <section className="notification-list" aria-hidden="true">
            {Array.from({ length: 3 }).map((_, index) => (
              <article key={`notif-skeleton-${index}`} className="notification-item notification-item-placeholder">
                <div className="notification-item-head">
                  <span className="skeleton-chip" />
                  <span className="skeleton-line skeleton-line-sm" />
                </div>
                <div className="notification-skeleton-body">
                  <span className="skeleton-line" />
                  <span className="skeleton-line" />
                  <span className="skeleton-line skeleton-line-lg" />
                </div>
              </article>
            ))}
          </section>
        )}
        {!loading && notifications.length === 0 && (
          <div className="notification-empty">No new notifications right now.</div>
        )}
        {!loading && notifications.length > 0 && (
          <section className="notification-list" aria-live="polite">
            {notifications.map((item) => (
              <article key={item.id} className="notification-item">
                <div className="notification-item-head">
                  <p className="notification-from">From: {item.adminName || "Admin"}</p>
                  <p className="notification-date">
                    {formatNotificationDate(item.dateMs, item.createdAt)}
                  </p>
                </div>
                <p className="notification-message">{item.message || "-"}</p>
              </article>
            ))}
          </section>
        )}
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
    <Modal open={open} onClose={onClose} cardClassName="panel-card-sm" labelledBy="notificationPanelTitle">
      {content}
    </Modal>
  );
}

export default NotificationPanel;

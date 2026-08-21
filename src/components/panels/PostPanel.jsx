import { POST_CATEGORIES } from "../../config/appConfig";
import Modal from "../common/Modal";
import StatusText from "../common/StatusText";

function PostPanel({
  open,
  onClose,
  form,
  setForm,
  onSubmit,
  formStatus,
  remainingStatus,
  canSubmit,
  asPage = false
}) {
  const content = (
    <>
      <div className="panel-head">
        <div>
          <h3 id="postPanelTitle">Create Anonymous Post</h3>
          <p>Post to the campus feed in real-time.</p>
          <StatusText status={formStatus} />
          <StatusText status={remainingStatus} />
        </div>
        {onClose && (
          <button
            className="close-btn"
            type="button"
            aria-label={asPage ? "Back" : "Close post modal"}
            onClick={onClose}
          >
            {asPage ? (<i class="fa fa-arrow-left" aria-hidden="true"></i>) : "x"}
          </button>
        )}
      </div>

      <div className="panel-body">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit();
          }}
          noValidate
        >
          <div className="input-grid">
            <label>
              Category
              <select
                value={form.category}
                onChange={(event) => setForm((prev) => ({ ...prev, category: event.target.value }))}
                required
              >
                <option value="">Select category</option>
                {POST_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category === "College-Talk" ? "College Talk" : category}
                  </option>
                ))}
              </select>
            </label>

            <label>
              To
              <input
                type="text"
                maxLength={80}
                placeholder="Example: To CSE 2nd year or To Library Team"
                value={form.to}
                onChange={(event) => setForm((prev) => ({ ...prev, to: event.target.value }))}
                required
              />
            </label>

            <label>
              Message
              <textarea
                maxLength={200}
                placeholder="Write your anonymous message..."
                value={form.message}
                onChange={(event) => setForm((prev) => ({ ...prev, message: event.target.value }))}
                required
              />
            </label>
            <div className="meta">{form.message.length}/200</div>
          </div>

          <div className="form-foot">
            <button className="btn btn-brand" type="submit" disabled={!canSubmit}>
              Post Now &nbsp;&nbsp; <i class="fa-regular fa-paper-plane"></i>
            </button>
          </div>
        </form>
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
    <Modal open={open} onClose={onClose} labelledBy="postPanelTitle">
      {content}
    </Modal>
  );
}

export default PostPanel;

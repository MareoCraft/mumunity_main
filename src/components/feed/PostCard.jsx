import { categoryClassName } from "../../models/postModel";
import { formatTime } from "../../utils/date";

function PostCard({ post, liked, onLike }) {
  return (
    <article className="post-card">
      <div className="post-top">
        <span className={`badge ${categoryClassName(post.category)}`}>{post.category || "General"}</span>
        <span className="stamp">{formatTime(post.createdAt)}</span>
      </div>

      <p className="to-line">
        <strong>To:</strong>
        {String(post.to || "Campus").toUpperCase()}
      </p>
      <p className="msg-line">{post.message || ""}</p>

      <div className="card-foot">
        <span className="stamp">Anonymous Student</span>
        <button className="like-btn" type="button" onClick={onLike} disabled={liked}>
          <span className="like-emoji">❤️‍🔥</span> ({post.likes || 0})
        </button>
      </div>
    </article>
  );
}

export default PostCard;

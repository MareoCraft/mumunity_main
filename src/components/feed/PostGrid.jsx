import PostCard from "./PostCard";

function PostGrid({ posts, loading, likedMap, onLike }) {
  if (loading) {
    return (
      <section className="post-grid" aria-busy="true">
        {Array.from({ length: 6 }).map((_, index) => (
          <article key={`skeleton-${index}`} className="post-card post-card-skeleton" aria-hidden="true">
            <div className="post-top">
              <span className="skeleton-chip" />
              <span className="skeleton-line skeleton-line-sm" />
            </div>
            <p className="to-line skeleton-line skeleton-line-md" />
            <div className="msg-line skeleton-paragraph">
              <span className="skeleton-line" />
              <span className="skeleton-line" />
              <span className="skeleton-line skeleton-line-lg" />
            </div>
            <div className="card-foot">
              <span className="skeleton-line skeleton-line-sm" />
              <span className="skeleton-pill" />
            </div>
          </article>
        ))}
      </section>
    );
  }

  return (
    <>
      <section className="post-grid" aria-live="polite">
        {posts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            liked={likedMap[post.id] === true}
            onLike={() => onLike(post.id)}
          />
        ))}
      </section>
      {!posts.length && <div className="empty-state">Speak your mind. Stay anonymous.</div>}
    </>
  );
}

export default PostGrid;

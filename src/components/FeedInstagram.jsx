import { useEffect, useState } from "react";

// Danh sách 5 cảm xúc kiểu Facebook (bấm mỗi lần đều tăng lượt thích +1 đúng yêu cầu kiểm thử Buổi 5)
const REACTIONS = [
  { id: "like", emoji: "👍", label: "Thích", color: "#2563eb" },
  { id: "love", emoji: "❤️", label: "Yêu thích", color: "#e11d48" },
  { id: "haha", emoji: "😆", label: "Haha", color: "#d97706" },
  { id: "wow", emoji: "😮", label: "Wow", color: "#ea580c" },
  { id: "sad", emoji: "😢", label: "Buồn", color: "#0284c7" },
];

// Component PostCard (bám sát Bước 5 Buổi 5: nhận post + onLike qua Props và log khi render)
function PostCard({ post, onLike }) {
  console.log("Render PostCard:", post.id);
  const [heartAnim, setHeartAnim] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);

  const currentReaction = REACTIONS.find((r) => r.id === post.myReaction);
  const reactionEmojis =
    post.reactionSummary && post.reactionSummary.length > 0
      ? post.reactionSummary
      : ["👍", "❤️"];

  const totalComments = post.comments.reduce(
    (sum, cmt) => sum + 1 + (cmt.replies ? cmt.replies.length : 0),
    0
  );

  function handleDoubleClick() {
    onLike(post.id, "love");
    setHeartAnim(true);
    setTimeout(() => setHeartAnim(false), 650);
  }

  function handlePickReaction(reactionId) {
    onLike(post.id, reactionId);
    setPickerOpen(false);
  }

  return (
    <article className="panel-card ig-post-card">
      {/* Đầu bài viết */}
      <div className="ig-post-header">
        <div className="ig-author">
          <div
            className="avatar-circle"
            style={{ background: post.avatarBg }}
          >
            {post.avatarText}
          </div>
          <div>
            <strong>{post.author}</strong>
            <span className="ig-time">{post.time}</span>
          </div>
        </div>
      </div>

      {/* Nội dung bài viết */}
      <p className="post-body-text">{post.content}</p>

      {/* Ảnh bài viết bo góc (nhấp đúp để thả tim) */}
      {post.image && (
        <div
          className="ig-media-box"
          onDoubleClick={handleDoubleClick}
          title="Nhấp đúp chuột vào ảnh để thích bài viết"
        >
          <img
            src={post.image}
            alt={post.content}
            className="ig-post-img"
          />
          {heartAnim && <span className="double-click-heart">❤️</span>}
        </div>
      )}

      {/* Thanh thống kê lượt thích & bình luận */}
      <div className="fb-stats-row">
        <span className="fb-react-summary">
          <span className="fb-emoji-stack">
            {reactionEmojis.slice(0, 3).map((em, idx) => (
              <span key={idx}>{em}</span>
            ))}
          </span>
          <span>{post.likes} lượt thích</span>
        </span>
        <span className="comment-count">{totalComments} bình luận</span>
      </div>

      {/* Thanh nút tương tác: Nút Thích hoạt động thật (tăng +1); nút Lưu & Sao chép chỉ trưng bày */}
      <div className="ig-actions-row">
        <div className="ig-left-actions">
          <div
            className={`fb-react-wrapper ${
              !currentReaction && pickerOpen ? "open" : ""
            }`}
            onMouseEnter={() => {
              if (!currentReaction) setPickerOpen(true);
            }}
            onMouseLeave={() => setPickerOpen(false)}
          >
            {!currentReaction && (
              <div className="fb-reaction-dock">
                {REACTIONS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="fb-react-option"
                    title={item.label}
                    onClick={() => handlePickReaction(item.id)}
                  >
                    <span>{item.emoji}</span>
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              className={`action-btn ${currentReaction ? "reacted" : ""}`}
              style={
                currentReaction
                  ? {
                      color: currentReaction.color,
                      borderColor: `${currentReaction.color}55`,
                      background: `${currentReaction.color}12`,
                    }
                  : undefined
              }
              onClick={() =>
                handlePickReaction(currentReaction ? currentReaction.id : "love")
              }
            >
              {currentReaction
                ? `${currentReaction.emoji} ${currentReaction.label}`
                : "🤍 Thích"}
            </button>
          </div>

          <button
            type="button"
            className="action-btn ui-locked"
            disabled
            title="Chức năng giao diện (chưa mở ở Buổi 5)"
          >
            🔖 Lưu
          </button>
        </div>

        <button
          type="button"
          className="btn-ghost ui-locked"
          disabled
          title="Chức năng giao diện (chưa mở ở Buổi 5)"
        >
          📋 Sao chép
        </button>
      </div>

      {/* Hiển thị cây bình luận mẫu kiểu Facebook (chỉ trưng bày giao diện, không cho thao tác) */}
      {post.comments.length > 0 && (
        <div className="fb-comment-tree">
          {post.comments.map((cmt) => {
            const replies = cmt.replies || [];
            return (
              <div key={cmt.id} className="fb-comment-node">
                <div className="fb-comment-row">
                  <div className="fb-cmt-avatar">
                    {cmt.author.slice(0, 1).toUpperCase()}
                  </div>
                  <div className="fb-cmt-body">
                    <div className="fb-cmt-bubble">
                      <strong>{cmt.author}</strong>
                      <p>{cmt.text}</p>
                    </div>
                    <div className="fb-cmt-meta">
                      {cmt.time && <span>{cmt.time}</span>}
                      <button
                        type="button"
                        className="fb-reply-trigger ui-locked"
                        disabled
                        title="Chưa mở ở Buổi 5"
                      >
                        Trả lời
                      </button>
                    </div>
                  </div>
                </div>

                {replies.length > 0 && (
                  <div className="fb-replies-branch">
                    {replies.map((rep) => (
                      <div key={rep.id} className="fb-reply-item">
                        <div className="fb-cmt-avatar sm">
                          {rep.author.slice(0, 1).toUpperCase()}
                        </div>
                        <div className="fb-cmt-body">
                          <div className="fb-cmt-bubble">
                            <strong>{rep.author}</strong>
                            <p>{rep.text}</p>
                          </div>
                          {rep.time && (
                            <div className="fb-cmt-meta">
                              <span>{rep.time}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Ô nhập bình luận chỉ hiển thị giao diện (khóa ở Buổi 5) */}
      <div className="ig-comment-form">
        <input
          type="text"
          placeholder="Viết bình luận... (mở ở buổi sau)"
          disabled
          className="ui-locked"
        />
        <button type="button" className="btn-mini ui-locked" disabled>
          Gửi
        </button>
      </div>
    </article>
  );
}

// Component NewsFeed thực thụ (bám sát Bước 6 Buổi 5: log render + useEffect setup/cleanup khi mount/unmount)
function NewsFeedList({ posts, onLike }) {
  console.log("Render NewsFeed");
  useEffect(() => {
    console.log("NewsFeed: effect setup");
    return () => console.log("NewsFeed: effect cleanup");
  }, []);

  return (
    <div className="post-list">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} onLike={onLike} />
      ))}
    </div>
  );
}

function FeedInstagram({ posts, showFeed, onToggleFeed, onLike }) {
  return (
    <section className="feed-container">
      {/* 1. Thanh tiêu đề: Bộ đếm tổng số bài viết + Nút Ẩn/Hiện bảng tin (hoạt động thật) */}
      <div className="panel-card feed-top-bar">
        <div>
          <h2 className="section-title">Bảng tin ({posts.length} bài viết)</h2>
          <p className="section-sub">Châu Ngọc Minh Thư-501250493 · Buổi 5</p>
        </div>
        <button type="button" className="btn-primary" onClick={onToggleFeed}>
          {showFeed ? "Ẩn bảng tin" : "Hiện bảng tin"}
        </button>
      </div>

      {/* 2. Khung đăng bài chỉ hiển thị giao diện (khóa theo yêu cầu Buổi 5: chưa triển khai Form) */}
      <div
        className="panel-card create-post-form ui-locked-card"
        title="Chưa triển khai Form đăng bài ở Buổi 5"
      >
        <textarea
          rows={2}
          placeholder="Châu ơi, hôm nay bạn muốn chia sẻ điều gì? (Form đăng bài sẽ mở ở Buổi 6)"
          disabled
          className="ui-locked"
        />
        <div className="create-post-actions">
          <button type="button" className="btn-ghost ui-locked" disabled>
            📷 Chọn ảnh từ máy
          </button>
          <button type="button" className="btn-primary ui-locked" disabled>
            Đăng bài
          </button>
        </div>
      </div>

      {/* 3. Mount / Unmount NewsFeedList khi bấm Ẩn/Hiện bảng tin */}
      {showFeed ? (
        <NewsFeedList posts={posts} onLike={onLike} />
      ) : (
        <div className="panel-card empty-box">
          <p>Bảng tin đang được ẩn. Nhấn "Hiện bảng tin" để mount lại NewsFeed!</p>
        </div>
      )}
    </section>
  );
}

export default FeedInstagram;

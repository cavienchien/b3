import { useEffect, useState } from "react";

// Danh sách 5 cảm xúc kiểu Facebook (chọn 1 lần, sau đó bấm tiếp để tăng lượt thích +1)
const REACTIONS = [
  { id: "like", emoji: "👍", label: "Thích", color: "#2563eb" },
  { id: "love", emoji: "❤️", label: "Yêu thích", color: "#e11d48" },
  { id: "haha", emoji: "😆", label: "Haha", color: "#d97706" },
  { id: "wow", emoji: "😮", label: "Wow", color: "#ea580c" },
  { id: "sad", emoji: "😢", label: "Buồn", color: "#0284c7" },
];

// Chuyển file ảnh từ máy sang Base64 để lưu được vào localStorage
function readFileAsBase64(file, callback) {
  const reader = new FileReader();
  reader.onload = () => callback(reader.result);
  reader.readAsDataURL(file);
}

// Component PostCard (đầy đủ tương tác: 5 cảm xúc, bình luận cây Facebook, lưu bài, sao chép, nhắn tin, xóa riêng)
function PostCard({
  post,
  onLike,
  onToggleSave,
  onAddComment,
  onAddReply,
  onDeletePost,
  onOpenChat,
}) {
  const [heartAnim, setHeartAnim] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [replyingCommentId, setReplyingCommentId] = useState(null);
  const [replyText, setReplyText] = useState("");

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

  function handleCopy() {
    const copyText = `${post.author}: ${post.content}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(copyText).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function handleCommentSubmit(e) {
    e.preventDefault();
    if (!commentText.trim()) return;
    onAddComment(post.id, commentText.trim());
    setCommentText("");
  }

  function handleReplySubmit(e, commentId) {
    e.preventDefault();
    if (!replyText.trim()) return;
    onAddReply(post.id, commentId, replyText.trim());
    setReplyText("");
    setReplyingCommentId(null);
  }

  return (
    <article className="panel-card ig-post-card">
      {/* Đầu bài viết: Tác giả + nút Nhắn tin + nút Xóa riêng từng bản tin */}
      <div className="ig-post-header">
        <div className="ig-author">
          {post.avatarImage ? (
            <img
              src={post.avatarImage}
              alt={post.author}
              className="avatar-circle avatar-img"
            />
          ) : (
            <div
              className="avatar-circle"
              style={{ background: post.avatarBg }}
            >
              {post.avatarText}
            </div>
          )}
          <div>
            <strong>{post.author}</strong>
            <span className="ig-time">{post.time}</span>
          </div>
        </div>

        <div className="post-header-actions">
          {post.authorId && (
            <button
              type="button"
              className="btn-mini post-msg-btn"
              onClick={() => onOpenChat(post.authorId)}
              title={`Mở hộp chat với ${post.author}`}
            >
              💬 Nhắn tin
            </button>
          )}
          <button
            type="button"
            className="btn-mini post-delete-btn"
            onClick={() => onDeletePost(post.id)}
            title="Xóa bản tin này"
          >
            🗑️ Xóa
          </button>
        </div>
      </div>

      {/* Nội dung bài viết */}
      {post.content && <p className="post-body-text">{post.content}</p>}

      {/* Ảnh bài viết bo góc (nhấp đúp để thả tim) */}
      {post.image && (
        <div
          className="ig-media-box"
          onDoubleClick={handleDoubleClick}
          title="Nhấp đúp chuột vào ảnh để thích bài viết"
        >
          <img
            src={post.image}
            alt={post.content || "Ảnh bài viết"}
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

      {/* Thanh nút tương tác: 5 cảm xúc (chọn 1 lần rồi bấm tăng tiếp) + Lưu bài + Sao chép */}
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
            className={`action-btn ${post.saved ? "saved" : ""}`}
            onClick={() => onToggleSave(post.id)}
            title="Lưu bài viết vào Trang cá nhân"
          >
            {post.saved ? "🔖 Đã lưu" : "🔖 Lưu"}
          </button>
        </div>

        <button
          type="button"
          className="btn-ghost"
          onClick={handleCopy}
          title="Sao chép nhanh nội dung bài viết"
        >
          {copied ? "✓ Đã sao chép" : "📋 Sao chép"}
        </button>
      </div>

      {/* Cây bình luận trả lời kiểu Facebook */}
      {post.comments.length > 0 && (
        <div className="fb-comment-tree">
          {post.comments.map((cmt) => {
            const replies = cmt.replies || [];
            const isReplyingHere = replyingCommentId === cmt.id;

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
                        className="fb-reply-trigger"
                        onClick={() => {
                          setReplyingCommentId(isReplyingHere ? null : cmt.id);
                          setReplyText("");
                        }}
                      >
                        {isReplyingHere ? "Hủy" : "Trả lời"}
                      </button>
                    </div>
                  </div>
                </div>

                {(replies.length > 0 || isReplyingHere) && (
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

                    {isReplyingHere && (
                      <form
                        className="fb-reply-form"
                        onSubmit={(e) => handleReplySubmit(e, cmt.id)}
                      >
                        <input
                          type="text"
                          autoFocus
                          placeholder={`Trả lời ${cmt.author}...`}
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                        />
                        <button type="submit" className="btn-mini">
                          Gửi
                        </button>
                      </form>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Ô nhập bình luận trực tiếp */}
      <form className="ig-comment-form" onSubmit={handleCommentSubmit}>
        <input
          type="text"
          placeholder="Viết bình luận..."
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
        />
        <button type="submit" className="btn-mini">
          Gửi
        </button>
      </form>
    </article>
  );
}

// Component NewsFeedList (quản lý danh sách bài viết)
function NewsFeedList({
  posts,
  onLike,
  onToggleSave,
  onAddComment,
  onAddReply,
  onDeletePost,
  onOpenChat,
}) {
  useEffect(() => {
    console.log("NewsFeed: effect setup");
    return () => console.log("NewsFeed: effect cleanup");
  }, []);

  return (
    <div className="post-list">
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          onLike={onLike}
          onToggleSave={onToggleSave}
          onAddComment={onAddComment}
          onAddReply={onAddReply}
          onDeletePost={onDeletePost}
          onOpenChat={onOpenChat}
        />
      ))}
    </div>
  );
}

function FeedInstagram({
  posts,
  totalCount,
  activeFilterLabel,
  onClearFilter,
  onAddPost,
  onLike,
  onToggleSave,
  onAddComment,
  onAddReply,
  onDeletePost,
  onRestorePosts,
  onOpenChat,
}) {
  const [newContent, setNewContent] = useState("");
  const [newImage, setNewImage] = useState("");

  function handlePickImage(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    readFileAsBase64(file, (base64) => setNewImage(base64));
    e.target.value = "";
  }

  function handleCreatePost(e) {
    e.preventDefault();
    if (!newContent.trim() && !newImage) return;
    onAddPost(newContent.trim(), newImage);
    setNewContent("");
    setNewImage("");
  }

  return (
    <section className="feed-container">
      {/* 1. Thanh tiêu đề: Tổng số bài viết */}
      <div className="panel-card feed-top-bar">
        <div>
          <h2 className="section-title">Bảng tin ({totalCount} bài viết)</h2>
          <p className="section-sub">Châu Ngọc Minh Thư - 501250493</p>
        </div>
        {totalCount === 0 && (
          <button
            type="button"
            className="btn-ghost"
            onClick={onRestorePosts}
          >
            ↺ Khôi phục bài mẫu
          </button>
        )}
      </div>

      {/* 2. Form đăng bài viết mới (Controlled Form: onChange + onSubmit + chọn ảnh) */}
      <form className="panel-card create-post-form" onSubmit={handleCreatePost}>
        <textarea
          rows={2}
          placeholder="Châu ơi, hôm nay bạn muốn chia sẻ điều gì với lớp?"
          value={newContent}
          onChange={(e) => setNewContent(e.target.value)}
        />

        {newImage && (
          <div className="preview-box">
            <img src={newImage} alt="Xem trước ảnh đăng" />
            <button
              type="button"
              className="remove-img-btn"
              onClick={() => setNewImage("")}
            >
              ✕ Xóa ảnh
            </button>
          </div>
        )}

        <div className="create-post-actions">
          <label className="btn-ghost file-label">
            📷 Chọn ảnh từ máy
            <input
              type="file"
              accept="image/*"
              hidden
              onChange={handlePickImage}
            />
          </label>
          <button type="submit" className="btn-primary">
            Đăng bài
          </button>
        </div>
      </form>

      {/* Thanh báo trạng thái đang lọc (khi tìm kiếm / lọc theo bạn) */}
      {activeFilterLabel && (
        <div className="panel-card filter-banner">
          <span>{activeFilterLabel}</span>
          <button type="button" className="btn-mini" onClick={onClearFilter}>
            ✕ Xóa bộ lọc
          </button>
        </div>
      )}

      {/* 3. Danh sách bài viết (xóa từng bài riêng biệt) */}
      {posts.length > 0 ? (
        <NewsFeedList
          posts={posts}
          onLike={onLike}
          onToggleSave={onToggleSave}
          onAddComment={onAddComment}
          onAddReply={onAddReply}
          onDeletePost={onDeletePost}
          onOpenChat={onOpenChat}
        />
      ) : (
        <div className="panel-card empty-box">
          <p>
            {activeFilterLabel
              ? "Không tìm thấy bài viết nào khớp với bộ lọc hiện tại."
              : "Chưa có bản tin nào. Hãy đăng bài mới hoặc khôi phục bài mẫu nhé!"}
          </p>
          {!activeFilterLabel && (
            <button
              type="button"
              className="btn-primary"
              onClick={onRestorePosts}
            >
              ↺ Khôi phục lại 5 bài viết mẫu
            </button>
          )}
        </div>
      )}
    </section>
  );
}

export default FeedInstagram;

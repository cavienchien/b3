import { useState } from "react";

// Chuyển file ảnh sang chuỗi Base64 để lưu được vào localStorage
function readFileAsBase64(file, callback) {
  const reader = new FileReader();
  reader.onload = () => callback(reader.result);
  reader.readAsDataURL(file);
}

function FeedInstagram({
  posts,
  friends,
  activeFriendId,
  showFeed,
  onToggleFeed,
  onSelectFriend,
  onAddPost,
  onToggleLike,
  onDoubleLike,
  onAddComment,
  onAddReply,
  onShareToChat,
}) {
  const [newContent, setNewContent] = useState("");
  const [newImage, setNewImage] = useState("");
  const [commentInputs, setCommentInputs] = useState({});
  const [replyingTo, setReplyingTo] = useState(null); // { postId, commentId }
  const [replyText, setReplyText] = useState("");
  const [heartAnimId, setHeartAnimId] = useState(null);
  const [sharedPostId, setSharedPostId] = useState(null);

  // Chọn ảnh từ máy tính khi đăng bài mới
  function handlePickImage(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    readFileAsBase64(file, (base64) => setNewImage(base64));
    e.target.value = "";
  }

  // Xử lý đăng bài viết mới
  function handleCreatePost(e) {
    e.preventDefault();
    if (!newContent.trim() && !newImage) return;

    onAddPost(newContent.trim(), newImage);
    setNewContent("");
    setNewImage("");
  }

  // Xử lý nhấp đúp vào ảnh để thả tim
  function handleImageDoubleClick(postId) {
    onDoubleLike(postId);
    setHeartAnimId(postId);
    setTimeout(() => setHeartAnimId(null), 650);
  }

  // Xử lý gửi bình luận cho từng bài viết
  function handleCommentSubmit(e, postId) {
    e.preventDefault();
    const text = (commentInputs[postId] || "").trim();
    if (!text) return;

    onAddComment(postId, text);
    setCommentInputs((prev) => ({ ...prev, [postId]: "" }));
  }

  // Xử lý gửi câu trả lời cho một bình luận (dạng cây Facebook)
  function handleReplySubmit(e, postId, commentId) {
    e.preventDefault();
    if (!replyText.trim()) return;

    onAddReply(postId, commentId, replyText.trim());
    setReplyText("");
    setReplyingTo(null);
  }

  // Đếm tổng số bình luận + trả lời của một bài viết
  function countTotalComments(comments) {
    return comments.reduce(
      (sum, cmt) => sum + 1 + (cmt.replies ? cmt.replies.length : 0),
      0
    );
  }

  // Xử lý chia sẻ bài viết sang khung chat đang mở
  function handleShareClick(post) {
    onShareToChat(post);
    setSharedPostId(post.id);
    setTimeout(() => setSharedPostId(null), 1500);
  }

  const activeFriend = friends.find((f) => f.id === activeFriendId);

  return (
    <section className="feed-container">
      {/* 1. Thanh tiêu đề: Bộ đếm tổng số bài viết + Nút Ẩn/Hiện bảng tin */}
      <div className="panel-card feed-top-bar">
        <div>
          <h2 className="section-title">Bảng tin lớp học</h2>
          <p className="section-sub">Tổng cộng: {posts.length} bài viết</p>
        </div>
        <button type="button" className="btn-primary" onClick={onToggleFeed}>
          {showFeed ? "Ẩn bảng tin" : "Hiện bảng tin"}
        </button>
      </div>

      {/* 2. Thanh Stories vòng tròn: Bấm vào bạn nào sẽ mở ngay khung chat với bạn đó */}
      <div className="panel-card stories-bar">
        {friends.map((friend) => {
          const isSelected = friend.id === activeFriendId;
          return (
            <button
              key={friend.id}
              type="button"
              className={`story-item ${isSelected ? "active" : ""}`}
              onClick={() => onSelectFriend(friend.id)}
              title={`Nhắn tin với ${friend.name}`}
            >
              <div className="story-ring">
                <div
                  className="avatar-circle avatar-lg"
                  style={{ background: friend.avatarBg }}
                >
                  {friend.avatarText}
                </div>
                {friend.online && <span className="online-dot" />}
              </div>
              <span className="story-name">{friend.shortName}</span>
            </button>
          );
        })}
      </div>

      {/* 3. Form đăng bài viết mới */}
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

      {/* 4. Danh sách bài viết (có thể ẩn/hiện) */}
      {!showFeed ? (
        <div className="panel-card empty-box">
          <p>Bảng tin đang được tạm ẩn. Nhấn "Hiện bảng tin" để xem lại nhé!</p>
        </div>
      ) : (
        <div className="post-list">
          {posts.map((post) => (
            <article key={post.id} className="panel-card ig-post-card">
              {/* Đầu bài viết */}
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
                {post.authorId && (
                  <button
                    type="button"
                    className="btn-mini"
                    onClick={() => onSelectFriend(post.authorId)}
                  >
                    Nhắn tin
                  </button>
                )}
              </div>

              {/* Khung ảnh / thẻ màu minh họa (hỗ trợ nhấp đúp chuột để thả tim) */}
              <div
                className="ig-media-box"
                onDoubleClick={() => handleImageDoubleClick(post.id)}
                title="Nhấp đúp chuột vào đây để thả tim"
              >
                {post.image ? (
                  <img
                    src={post.image}
                    alt={post.content}
                    className="ig-post-img"
                  />
                ) : (
                  <div
                    className="ig-color-poster"
                    style={{ background: post.cardBg }}
                  >
                    <span className="poster-emoji">{post.cardEmoji || "✨"}</span>
                    <p className="poster-label">
                      {post.cardLabel || post.content}
                    </p>
                  </div>
                )}

                {heartAnimId === post.id && (
                  <span className="double-click-heart">❤️</span>
                )}
              </div>

              {/* Thanh nút tương tác */}
              <div className="ig-actions-row">
                <div className="ig-left-actions">
                  <button
                    type="button"
                    className={`action-btn ${post.liked ? "liked" : ""}`}
                    onClick={() => onToggleLike(post.id)}
                  >
                    {post.liked ? "❤️" : "🤍"} {post.likes} lượt thích
                  </button>
                  <span className="comment-count">
                    💬 {countTotalComments(post.comments)} bình luận
                  </span>
                </div>

                <button
                  type="button"
                  className="btn-ghost share-btn"
                  onClick={() => handleShareClick(post)}
                  title={`Gửi vào khung chat với ${
                    activeFriend ? activeFriend.shortName : "bạn bè"
                  }`}
                >
                  {sharedPostId === post.id
                    ? "✓ Đã gửi vào chat"
                    : "✈️ Gửi vào chat"}
                </button>
              </div>

              {/* Nội dung bài viết */}
              <p className="ig-caption">
                <strong>{post.author}</strong> {post.content}
              </p>

              {/* Danh sách bình luận dạng cây trả lời như Facebook */}
              {post.comments.length > 0 && (
                <div className="fb-comment-tree">
                  {post.comments.map((cmt) => {
                    const replies = cmt.replies || [];
                    const isReplyingHere =
                      replyingTo &&
                      replyingTo.postId === post.id &&
                      replyingTo.commentId === cmt.id;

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
                                  setReplyingTo(
                                    isReplyingHere
                                      ? null
                                      : { postId: post.id, commentId: cmt.id }
                                  );
                                  setReplyText("");
                                }}
                              >
                                {isReplyingHere ? "Hủy" : "Trả lời"}
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Nhánh con: danh sách câu trả lời lùi vào theo cây */}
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
                                onSubmit={(e) =>
                                  handleReplySubmit(e, post.id, cmt.id)
                                }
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
              <form
                className="ig-comment-form"
                onSubmit={(e) => handleCommentSubmit(e, post.id)}
              >
                <input
                  type="text"
                  placeholder="Viết bình luận..."
                  value={commentInputs[post.id] || ""}
                  onChange={(e) =>
                    setCommentInputs((prev) => ({
                      ...prev,
                      [post.id]: e.target.value,
                    }))
                  }
                />
                <button type="submit" className="btn-mini">
                  Gửi
                </button>
              </form>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default FeedInstagram;

/* ============================================================================
   FILE: src/components/BangTinTrangChu.jsx — TRANG CHỦ BẢNG TIN MINI SOCIAL
   Mục lục nhanh:
   - VoiceNotePlayer : Khung phát ghi âm giọng nói kiểu Threads trên bài viết
   - InlineAiVideo   : Khung phát video ngắn AI trực tiếp trên bảng tin
   - PostCard        : Thẻ 1 bài viết (nội dung, #hashtag, ảnh/video, 5 cảm xúc ràng buộc 1 lần,
                       nút Chia sẻ máy bay giấy + Sửa + Xóa ở góc trái dưới, Lưu ở góc phải,
                       và cây bình luận trả lời kiểu Facebook)
   - FeedInstagram   : Gồm (1) Thanh Stories, (2) Thanh đăng bài nhỏ gọn, (3) Danh sách bài viết
   ============================================================================ */
import { useEffect, useRef, useState } from "react";

const REACTIONS = [
  { id: "like", emoji: "👍", label: "Thích", color: "#2563eb" },
  { id: "love", emoji: "❤️", label: "Yêu thích", color: "#e11d48" },
  { id: "haha", emoji: "😆", label: "Haha", color: "#d97706" },
  { id: "wow", emoji: "😮", label: "Wow", color: "#ea580c" },
  { id: "sad", emoji: "😢", label: "Buồn", color: "#0284c7" },
];

const FILTER_CSS_MAP = {
  none: "none",
  warm: "sepia(0.25) saturate(1.25) contrast(1.05)",
  pastel: "brightness(1.08) saturate(0.92) contrast(0.95)",
  bw: "grayscale(1) contrast(1.12)",
  vivid: "saturate(1.45) contrast(1.08)",
};

function PaperPlaneIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="17"
      height="17"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  );
}

// Tạo 1 nốt nhạc nhẹ bằng Web Audio API khi trình duyệt không hỗ trợ đọc giọng nói
function playSoftTone() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.06, ctx.currentTime + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        ctx.currentTime + idx * 0.14 + 0.35
      );
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.14);
      osc.stop(ctx.currentTime + idx * 0.14 + 0.36);
    });
  } catch {
    // Bỏ qua nếu trình duyệt chặn audio
  }
}

// Khung phát Voice Note kiểu Threads trên bài viết (phát ghi âm thật hoặc đọc giọng tiếng Việt qua SpeechSynthesis)
function VoiceNotePlayer({ voiceNote }) {
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function handleToggle() {
    // Trường hợp 1: Có file ghi âm thật từ micro (Base64 audioUrl)
    if (voiceNote.audioUrl && audioRef.current) {
      if (playing) {
        audioRef.current.pause();
        setPlaying(false);
      } else {
        audioRef.current.play().catch(() => {});
        setPlaying(true);
      }
      return;
    }

    // Trường hợp 2: Bài Voice mẫu -> dùng giọng đọc tiếng Việt thật của trình duyệt (SpeechSynthesis)
    if (playing) {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
      setPlaying(false);
      return;
    }

    const spokenText =
      voiceNote.script ||
      voiceNote.label ||
      "Xin chào các bạn trên MINI SOCIAL!";

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(spokenText);
      utter.lang = "vi-VN";
      utter.rate = 1.02;

      const voices = window.speechSynthesis.getVoices();
      const viVoice = voices.find((v) =>
        v.lang.toLowerCase().startsWith("vi")
      );
      if (viVoice) utter.voice = viVoice;

      utter.onend = () => setPlaying(false);
      utter.onerror = () => setPlaying(false);

      setPlaying(true);
      playSoftTone();
      window.speechSynthesis.speak(utter);
    } else {
      playSoftTone();
      setPlaying(true);
      setTimeout(() => setPlaying(false), 4000);
    }
  }

  return (
    <div className="threads-voice-wrap">
      <div className="threads-voice-player">
        <button
          type="button"
          className="voice-play-circle"
          onClick={handleToggle}
          title={playing ? "Dừng phát" : "Bấm để nghe âm thanh"}
        >
          {playing ? "❚❚" : "▶"}
        </button>
        <div className="voice-player-mid">
          <strong>🎙️ {voiceNote.label || "Ghi âm giọng nói"}</strong>
          <div className={`voice-bars ${playing ? "playing" : ""}`}>
            <span />
            <span />
            <span />
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>
        </div>
        <span className="voice-duration-pill">
          {playing ? "🔊 Đang phát" : voiceNote.duration}
        </span>
        {voiceNote.audioUrl && (
          <audio
            ref={audioRef}
            src={voiceNote.audioUrl}
            onEnded={() => setPlaying(false)}
          />
        )}
      </div>

      {/* Hiện phụ đề lời thoại khi đang phát bài Voice mẫu */}
      {playing && voiceNote.script && (
        <p className="voice-live-subtitle">🔊 "{voiceNote.script}"</p>
      )}
    </div>
  );
}

// Khung phát Video AI trực tiếp trên Bảng tin (tận dụng 2 khung hình dọc AI)
function InlineAiVideo({ post, onDoubleClick }) {
  const [playing, setPlaying] = useState(false);
  const [secondScene, setSecondScene] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      setSecondScene((prev) => !prev);
    }, 3500);
    return () => clearInterval(timer);
  }, [playing]);

  return (
    <div
      className={`inline-ai-video ${playing ? "playing" : ""} effect-${
        post.videoEffect || "sparkle"
      }`}
      onClick={() => setPlaying((p) => !p)}
      onDoubleClick={onDoubleClick}
      title="Bấm để phát / tạm dừng video AI"
    >
      <img
        src={post.videoFrameA}
        alt={post.content}
        className={`reel-poster-img scene-a ${!secondScene ? "visible" : ""}`}
      />
      {post.videoFrameB && (
        <img
          src={post.videoFrameB}
          alt={post.content}
          className={`reel-poster-img scene-b ${secondScene ? "visible" : ""}`}
        />
      )}
      <div className="reel-ambient-fx" aria-hidden="true" />
      <div className="reel-overlay-gradient" />
      <span className="inline-video-badge">
        {playing ? "● Đang phát Video AI" : "▶ Video AI"} ·{" "}
        {post.videoDuration || "0:12"}
      </span>
      {!playing && <div className="reel-play-btn">▶</div>}
    </div>
  );
}

// Component PostCard (ràng buộc 1 lượt tương tác/bài viết, có nút Sửa cho bài của mình, Share máy bay giấy + Xóa góc trái dưới)
function PostCard({
  post,
  friends,
  isOwnPost,
  showActivityStatus,
  onReactPost,
  onDoubleLike,
  onToggleSave,
  onAddComment,
  onAddReply,
  onEditPost,
  onDeletePost,
  onSharePostToFriend,
  onClickHashtag,
}) {
  const [heartAnim, setHeartAnim] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [sentFriends, setSentFriends] = useState({});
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

  const authorObj = friends.find((f) => f.id === post.authorId);
  const isAuthorOnline =
    showActivityStatus && (isOwnPost ? true : Boolean(authorObj?.online));

  function handleDoubleClick() {
    onDoubleLike(post.id);
    setHeartAnim(true);
    setTimeout(() => setHeartAnim(false), 650);
  }

  function handlePickReaction(reactionId) {
    onReactPost(post.id, reactionId);
    setPickerOpen(false);
  }

  function handleShareTo(friendId) {
    onSharePostToFriend(post, friendId);
    setSentFriends((prev) => ({ ...prev, [friendId]: true }));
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
    <article className="panel-card ig-post-card" id={`post-${post.id}`}>
      {/* Đầu bài viết: Tác giả + chấm xanh hoạt động + chủ đề */}
      <div className="ig-post-header">
        <div className="ig-author">
          <div className="fb-chat-avatar-wrap">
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
            {isAuthorOnline && <span className="fb-online-dot" />}
          </div>
          <div>
            <strong>{post.author}</strong>
            <span className="ig-time">
              {post.time}
              {post.topic ? ` · ${post.topic}` : ""}
              {post.edited ? " · Đã chỉnh sửa" : ""}
            </span>
          </div>
        </div>
      </div>

      {/* Nội dung bài viết */}
      {post.content && <p className="post-body-text">{post.content}</p>}

      {/* Danh sách #hashtag bấm lọc trực tiếp */}
      {post.hashtags && post.hashtags.length > 0 && (
        <div className="post-hashtags-row">
          {post.hashtags.map((tag) => (
            <button
              key={tag}
              type="button"
              className="post-hashtag-btn"
              onClick={() => onClickHashtag(tag)}
              title={`Lọc bài viết theo ${tag}`}
            >
              {tag}
            </button>
          ))}
        </div>
      )}

      {/* Voice Note kiểu Threads */}
      {post.voiceNote && <VoiceNotePlayer voiceNote={post.voiceNote} />}

      {/* Video tải từ máy / Video AI / Ảnh bài viết */}
      {post.videoUrl ? (
        <div className="ig-media-box">
          <video src={post.videoUrl} controls className="ig-post-video" />
        </div>
      ) : post.mediaType === "ai-video" && post.videoFrameA ? (
        <div className="ig-media-box">
          <InlineAiVideo post={post} onDoubleClick={handleDoubleClick} />
          {heartAnim && <span className="double-click-heart">❤️</span>}
        </div>
      ) : (
        post.image && (
          <div
            className="ig-media-box"
            onDoubleClick={handleDoubleClick}
            title="Nhấp đúp chuột vào ảnh để thả tim (tối đa 1 lần)"
          >
            <img
              src={post.image}
              alt={post.content || "Ảnh bài viết"}
              className="ig-post-img"
              style={{
                filter: FILTER_CSS_MAP[post.photoFilter || "none"] || "none",
              }}
            />
            {heartAnim && <span className="double-click-heart">❤️</span>}
          </div>
        )
      )}

      {/* Thống kê lượt thích & bình luận */}
      <div className="fb-stats-row">
        <span className="fb-react-summary">
          <span className="fb-emoji-stack">
            {reactionEmojis.slice(0, 3).map((em, idx) => (
              <span key={idx}>{em}</span>
            ))}
          </span>
          <span>{post.likes} lượt tương tác</span>
        </span>
        <span className="comment-count">{totalComments} bình luận</span>
      </div>

      {/* Hàng nút tương tác dưới: Góc trái [Thích · ✈️ Chia sẻ · ✏️ Sửa · 🗑️ Xóa], góc phải [🔖 Lưu] */}
      <div className="ig-actions-row">
        <div className="ig-left-actions">
          <div
            className={`fb-react-wrapper ${pickerOpen ? "open" : ""}`}
            onMouseEnter={() => setPickerOpen(true)}
            onMouseLeave={() => setPickerOpen(false)}
          >
            <div className="fb-reaction-dock">
              {REACTIONS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`fb-react-option ${
                    post.myReaction === item.id ? "picked" : ""
                  }`}
                  title={item.label}
                  onClick={() => handlePickReaction(item.id)}
                >
                  <span>{item.emoji}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              className={`action-btn ${currentReaction ? "reacted" : ""}`}
              style={
                currentReaction
                  ? {
                      color: currentReaction.color,
                      borderColor: `${currentReaction.color}55`,
                      background: `${currentReaction.color}16`,
                    }
                  : undefined
              }
              onClick={() =>
                handlePickReaction(currentReaction ? currentReaction.id : "love")
              }
              title={
                currentReaction
                  ? "Bấm lại để bỏ tương tác (mỗi người tối đa 1 lần)"
                  : "Rê chuột chọn cảm xúc hoặc bấm để thả tim"
              }
            >
              {currentReaction
                ? `${currentReaction.emoji} ${currentReaction.label}`
                : "🤍 Thích"}
            </button>
          </div>

          {/* Chia sẻ máy bay giấy */}
          <div className="share-popover-wrap">
            <button
              type="button"
              className={`action-btn share-plane-btn ${
                shareOpen ? "active" : ""
              }`}
              onClick={() => setShareOpen((prev) => !prev)}
              title="Chia sẻ bài viết cho bạn bè"
            >
              <PaperPlaneIcon />
              <span>Chia sẻ</span>
            </button>

            {shareOpen && (
              <div className="share-friends-popover">
                <div className="share-popover-head">
                  <strong>Chia sẻ đến bạn bè</strong>
                  <button
                    type="button"
                    className="ig-dropdown-close"
                    onClick={() => setShareOpen(false)}
                  >
                    ✕
                  </button>
                </div>
                <div className="share-friends-list">
                  {friends.map((friend) => {
                    const isSent = Boolean(sentFriends[friend.id]);
                    return (
                      <div key={friend.id} className="share-friend-row">
                        <div className="share-friend-info">
                          <div
                            className="avatar-circle avatar-sm"
                            style={{ background: friend.avatarBg }}
                          >
                            {friend.avatarText}
                          </div>
                          <span>{friend.name}</span>
                        </div>
                        <button
                          type="button"
                          className={`btn-mini ${
                            isSent ? "sent-badge-btn" : ""
                          }`}
                          onClick={() => handleShareTo(friend.id)}
                        >
                          {isSent ? "✓ Đã gửi" : "Gửi"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {isOwnPost && (
            <button
              type="button"
              className="action-btn"
              onClick={() => onEditPost(post)}
              title="Chỉnh sửa bài viết này"
            >
              ✏️ Sửa
            </button>
          )}

          <button
            type="button"
            className="action-btn post-delete-btn"
            onClick={() => onDeletePost(post.id)}
            title="Xóa bản tin này"
          >
            🗑️ Xóa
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

function FeedInstagram({
  profile,
  posts,
  friends,
  stories,
  viewedStoryIds,
  showActivityStatus,
  totalCount,
  activeFilterLabel,
  onClearFilter,
  onOpenComposer,
  onOpenStory,
  onReactPost,
  onDoubleLike,
  onToggleSave,
  onAddComment,
  onAddReply,
  onEditPost,
  onDeletePost,
  onRestorePosts,
  onSharePostToFriend,
  onClickHashtag,
}) {
  return (
    <section className="feed-container">
      {/* 1. Thanh Stories chuẩn Instagram (tận dụng lại bộ video AI) */}
      <div className="panel-card ig-stories-strip">
        {stories.map((story, idx) => {
          const isViewed = viewedStoryIds.includes(story.id);
          const friendObj = friends.find((f) => f.id === story.authorId);
          const showDot =
            showActivityStatus &&
            (story.authorId === "chau" || Boolean(friendObj?.online));

          return (
            <button
              key={story.id}
              type="button"
              className={`ig-story-btn ${isViewed ? "viewed" : ""}`}
              onClick={() => onOpenStory(idx)}
              title={`Xem Story của ${story.fullName}`}
            >
              <div className="ig-story-ring">
                <div className="ig-story-avatar-inner">
                  {story.avatarImage ? (
                    <img
                      src={story.avatarImage}
                      alt={story.author}
                      className="avatar-circle avatar-lg avatar-img"
                    />
                  ) : (
                    <div
                      className="avatar-circle avatar-lg"
                      style={{ background: story.avatarBg }}
                    >
                      {story.avatarText}
                    </div>
                  )}
                </div>
                {showDot && <span className="story-online-dot" />}
              </div>
              <span className="ig-story-label">{story.author}</span>
            </button>
          );
        })}
      </div>

      {/* 2. Thanh đăng bài nhỏ gọn (bấm vào mở trang đăng bài chuẩn Instagram + Voice Threads + #hashtag) */}
      <div className="panel-card compact-composer-bar">
        <div className="fb-chat-avatar-wrap">
          {profile.avatarImage ? (
            <img
              src={profile.avatarImage}
              alt={profile.name}
              className="avatar-circle avatar-img"
            />
          ) : (
            <div
              className="avatar-circle"
              style={{ background: profile.avatarBg }}
            >
              {profile.avatarText}
            </div>
          )}
          {showActivityStatus && <span className="fb-online-dot" />}
        </div>

        <button
          type="button"
          className="compact-composer-trigger"
          onClick={onOpenComposer}
        >
          {profile.name} ơi, tạo bài viết, ảnh/video, 🎙️ Voice hoặc #hashtag...
        </button>

        <button
          type="button"
          className="btn-primary compact-post-btn"
          onClick={onOpenComposer}
        >
          + Đăng
        </button>
      </div>

      {/* Thanh báo trạng thái đang lọc (nếu bấm vào #hashtag hoặc từ Tìm kiếm) */}
      {activeFilterLabel && (
        <div className="panel-card filter-banner">
          <span>{activeFilterLabel}</span>
          <button type="button" className="btn-mini" onClick={onClearFilter}>
            ✕ Xóa bộ lọc
          </button>
        </div>
      )}

      {/* 3. Danh sách bài viết đa chủ đề */}
      {posts.length > 0 ? (
        <div className="post-list">
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              friends={friends}
              isOwnPost={!post.authorId || post.author === profile.name}
              showActivityStatus={showActivityStatus}
              onReactPost={onReactPost}
              onDoubleLike={onDoubleLike}
              onToggleSave={onToggleSave}
              onAddComment={onAddComment}
              onAddReply={onAddReply}
              onEditPost={onEditPost}
              onDeletePost={onDeletePost}
              onSharePostToFriend={onSharePostToFriend}
              onClickHashtag={onClickHashtag}
            />
          ))}
        </div>
      ) : (
        <div className="panel-card empty-box">
          <p>
            {activeFilterLabel
              ? "Không tìm thấy bài viết nào khớp với bộ lọc hiện tại."
              : `Hiện chưa có bài viết nào (${totalCount} bài).`}
          </p>
          {!activeFilterLabel && (
            <button
              type="button"
              className="btn-primary"
              onClick={onRestorePosts}
            >
              ↺ Khôi phục lại 12 bài viết mẫu
            </button>
          )}
        </div>
      )}
    </section>
  );
}

export default FeedInstagram;

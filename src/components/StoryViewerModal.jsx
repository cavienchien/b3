/* ============================================================================
   FILE: src/components/StoryViewerModal.jsx — TRÌNH XEM STORY TOÀN MÀN HÌNH
   - Tận dụng lại 3 video ngắn AI dọc 9:16 đã tạo để phát Story mượt mà
   - Thanh thời gian phân đoạn tự chạy 6 giây, nút dừng/tiếp tục, chuyển Story trái/phải
   - Ô trả lời Story (đẩy tin nhắn vào Instagram Direct) & nút thả tim ràng buộc 1 lần
   ============================================================================ */
import { useEffect, useState } from "react";

// Trình xem Story toàn màn hình chuẩn Instagram (tận dụng lại bộ video ngắn AI dọc 9:16)
function StoryViewerModal({
  stories,
  startIndex,
  likedStoryIds,
  onToggleLikeStory,
  onReplyStory,
  onClose,
  onMarkViewed,
}) {
  const [index, setIndex] = useState(startIndex);
  const [progress, setProgress] = useState(0);
  const [paused, setPaused] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [sentNotice, setSentNotice] = useState(false);

  const story = stories[index];
  const isLiked = likedStoryIds.includes(story.id);
  const showSecondScene = progress >= 50 && Boolean(story.frameB);

  useEffect(() => {
    onMarkViewed(story.id);
  }, [story.id, onMarkViewed]);

  // Thanh thời gian chạy tự động 6 giây / story
  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          if (index < stories.length - 1) {
            setIndex((i) => i + 1);
            return 0;
          }
          onClose();
          return 100;
        }
        return prev + 2;
      });
    }, 120);
    return () => clearInterval(timer);
  }, [paused, index, stories.length, onClose]);

  function handlePrev() {
    setProgress(0);
    setIndex((i) => (i > 0 ? i - 1 : 0));
  }

  function handleNext() {
    setProgress(0);
    if (index < stories.length - 1) {
      setIndex((i) => i + 1);
    } else {
      onClose();
    }
  }

  function handleReplySubmit(e) {
    e.preventDefault();
    if (!replyText.trim() || story.authorId === "chau") return;
    onReplyStory(story, replyText.trim());
    setReplyText("");
    setSentNotice(true);
    setTimeout(() => setSentNotice(false), 1600);
  }

  return (
    <div className="story-viewer-backdrop" onClick={onClose}>
      <div
        className="story-viewer-stage"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Thanh tiến trình phân đoạn ở đầu màn hình */}
        <div className="story-progress-bars">
          {stories.map((s, idx) => (
            <div key={s.id} className="story-bar-track">
              <div
                className="story-bar-fill"
                style={{
                  width:
                    idx < index ? "100%" : idx === index ? `${progress}%` : "0%",
                }}
              />
            </div>
          ))}
        </div>

        {/* Thông tin người đăng Story */}
        <div className="story-viewer-head">
          <div className="story-viewer-user">
            {story.avatarImage ? (
              <img
                src={story.avatarImage}
                alt={story.fullName}
                className="avatar-circle avatar-sm avatar-img"
              />
            ) : (
              <div
                className="avatar-circle avatar-sm"
                style={{ background: story.avatarBg }}
              >
                {story.avatarText}
              </div>
            )}
            <div>
              <strong>{story.fullName}</strong>
              <span>
                {story.time} · 🎵 {story.music}
              </span>
            </div>
          </div>

          <div className="story-head-btns">
            <button
              type="button"
              className="story-ctrl-btn"
              onClick={() => setPaused((p) => !p)}
              title={paused ? "Tiếp tục" : "Tạm dừng"}
            >
              {paused ? "▶" : "❚❚"}
            </button>
            <button
              type="button"
              className="story-ctrl-btn"
              onClick={onClose}
              title="Đóng Story"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Nội dung Video AI / Ảnh Story */}
        <div
          className={`story-media-canvas ${!paused ? "playing" : ""} effect-${
            story.effect || "sparkle"
          }`}
        >
          <img
            src={story.frameA}
            alt={story.caption}
            className={`reel-poster-img scene-a ${
              !showSecondScene ? "visible" : ""
            }`}
          />
          {story.frameB && (
            <img
              src={story.frameB}
              alt={`${story.caption} cảnh 2`}
              className={`reel-poster-img scene-b ${
                showSecondScene ? "visible" : ""
              }`}
            />
          )}
          <div className="reel-ambient-fx" aria-hidden="true" />
          <div className="reel-overlay-gradient" />

          {/* Vùng bấm chuyển Story trước / sau */}
          <button
            type="button"
            className="story-nav-zone prev"
            onClick={handlePrev}
            aria-label="Story trước"
          >
            ‹
          </button>
          <button
            type="button"
            className="story-nav-zone next"
            onClick={handleNext}
            aria-label="Story tiếp theo"
          >
            ›
          </button>

          <p className="story-caption-text">{story.caption}</p>
        </div>

        {/* Thanh trả lời Story & Thả tim (ràng buộc 1 lần bật/tắt mỗi story) */}
        <div className="story-viewer-footer">
          {story.authorId !== "chau" ? (
            <form className="story-reply-form" onSubmit={handleReplySubmit}>
              <input
                type="text"
                placeholder={
                  sentNotice
                    ? "✓ Đã gửi phản hồi vào tin nhắn!"
                    : `Trả lời ${story.author}...`
                }
                value={replyText}
                onFocus={() => setPaused(true)}
                onBlur={() => setPaused(false)}
                onChange={(e) => setReplyText(e.target.value)}
              />
              {replyText.trim() && (
                <button type="submit" className="btn-primary">
                  Gửi
                </button>
              )}
            </form>
          ) : (
            <span className="story-owner-note">
              👀 Đang hiển thị tin của bạn (video AI)
            </span>
          )}

          <button
            type="button"
            className={`story-heart-btn ${isLiked ? "liked" : ""}`}
            onClick={() => onToggleLikeStory(story.id)}
            title={isLiked ? "Bỏ tim Story" : "Thả tim Story"}
          >
            {isLiked ? "❤️" : "🤍"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default StoryViewerModal;

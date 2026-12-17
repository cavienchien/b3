/* ============================================================================
   FILE: src/components/VideoNgan.jsx — MỤC VIDEO NGẮN (REELS)
   - Lưới video ngắn bấm vào mở trình xem toàn màn hình y chang Instagram Reels
   - Tự động chuyển 4 góc quay điện ảnh (CAMERA_SHOTS) + chớp chuyển cảnh + đĩa nhạc xoay
   - Ràng buộc 1 lượt thả tim / video (bấm lại để bỏ tim) + Chia sẻ máy bay giấy cho bạn bè
   ============================================================================ */
import { useEffect, useState } from "react";

const CAMERA_SHOTS = [
  { id: "shot-wide", label: "Góc 1 · Toàn cảnh", scene: "A" },
  { id: "shot-dolly", label: "Góc 2 · Đẩy góc gần", scene: "A" },
  { id: "shot-pan", label: "Góc 3 · Lướt cận cảnh", scene: "B" },
  { id: "shot-tilt", label: "Góc 4 · Góc nghiêng nghệ thuật", scene: "B" },
];

function PaperPlaneIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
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

// Mục Video ngắn (Reels): KHÔNG có banner chữ thừa, chuyển 4 góc quay điện ảnh liên tục + đĩa nhạc xoay + bấm vào xem toàn màn hình y chang Instagram
function ReelsTab({ reels, friends, onToggleLikeReel, onShareReelToFriend }) {
  const [viewerIndex, setViewerIndex] = useState(null);
  const [paused, setPaused] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [cutFlash, setCutFlash] = useState(false);
  const [heartBurst, setHeartBurst] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [sentMap, setSentMap] = useState({});

  const activeReel = viewerIndex !== null ? reels[viewerIndex] : null;
  const totalSec = activeReel?.durationSec || 12;
  const shotIndex = Math.floor((elapsedSec / totalSec) * CAMERA_SHOTS.length) % CAMERA_SHOTS.length;
  const currentShot = CAMERA_SHOTS[shotIndex];

  useEffect(() => {
    if (!activeReel || paused) return;
    const timer = setInterval(() => {
      setElapsedSec((cur) => (cur >= totalSec - 1 ? 0 : cur + 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [activeReel, paused, totalSec]);

  // Hiệu ứng chớp chuyển góc quay điện ảnh mỗi khi đổi shot
  useEffect(() => {
    if (!activeReel) return;
    setCutFlash(true);
    const t = setTimeout(() => setCutFlash(false), 260);
    return () => clearTimeout(t);
  }, [shotIndex, activeReel]);

  function openReel(idx) {
    setViewerIndex(idx);
    setElapsedSec(0);
    setPaused(false);
    setShareOpen(false);
  }

  function handlePrevReel() {
    setElapsedSec(0);
    setPaused(false);
    setShareOpen(false);
    setViewerIndex((i) => (i > 0 ? i - 1 : reels.length - 1));
  }

  function handleNextReel() {
    setElapsedSec(0);
    setPaused(false);
    setShareOpen(false);
    setViewerIndex((i) => (i < reels.length - 1 ? i + 1 : 0));
  }

  function handleDoubleTapReel(e) {
    e.stopPropagation();
    if (activeReel && !activeReel.liked) {
      onToggleLikeReel(activeReel.id);
    }
    setHeartBurst(true);
    setTimeout(() => setHeartBurst(false), 650);
  }

  function formatSec(sec) {
    return `0:${String(sec).padStart(2, "0")}`;
  }

  function handleShareTo(reel, friendId) {
    onShareReelToFriend(reel, friendId);
    setSentMap((prev) => ({ ...prev, [`${reel.id}-${friendId}`]: true }));
  }

  return (
    <section className="reels-section">
      {/* Lưới 3 Video ngắn tràn đẹp — không có thanh tiêu đề thừa, bấm vào là xem toàn màn hình ngay */}
      <div className="reels-grid">
        {reels.map((reel, idx) => (
          <article
            key={reel.id}
            className="reel-card reel-card-live"
            onClick={() => openReel(idx)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === "Enter" && openReel(idx)}
          >
            <div className={`reel-stage playing effect-${reel.effect || "sparkle"}`}>
              <img
                src={reel.frameA || reel.poster}
                alt={reel.title}
                className="reel-poster-img visible reel-preview-motion"
              />
              <div className="reel-ambient-fx" aria-hidden="true" />
              <div className="reel-overlay-gradient" />

              <div className="reel-top-bar">
                <span className="reel-badge">▶ 0:{reel.durationSec || 12}</span>
                <span className="reel-ai-pill">✨ 4 Góc Quay</span>
              </div>

              <div className="reel-play-btn" aria-hidden="true">
                ▶
              </div>

              <div className="reel-bottom-info">
                <div className="reel-author-row">
                  <div
                    className="avatar-circle avatar-sm"
                    style={{ background: reel.avatarBg }}
                  >
                    {reel.avatarText}
                  </div>
                  <strong>{reel.author}</strong>
                </div>
                <p>{reel.title}</p>
                <span className="reel-music-inline">
                  ❤️ {reel.likes} · 🎵 {reel.music}
                </span>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Trình xem Video ngắn toàn màn hình chuẩn Instagram Reels với 4 góc quay điện ảnh */}
      {activeReel && (
        <div
          className="story-viewer-backdrop"
          onClick={() => setViewerIndex(null)}
        >
          <div
            className="story-viewer-stage reel-theater"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={`story-media-canvas ${!paused ? "playing" : ""} effect-${
                activeReel.effect || "sparkle"
              } ${currentShot.id}`}
              onClick={() => setPaused((p) => !p)}
              onDoubleClick={handleDoubleTapReel}
            >
              <img
                src={activeReel.frameA}
                alt={activeReel.title}
                className={`reel-poster-img reel-cinematic-img ${
                  currentShot.scene === "A" ? "visible" : ""
                }`}
              />
              {activeReel.frameB && (
                <img
                  src={activeReel.frameB}
                  alt={`${activeReel.title} cảnh 2`}
                  className={`reel-poster-img reel-cinematic-img ${
                    currentShot.scene === "B" ? "visible" : ""
                  }`}
                />
              )}

              <div className="reel-ambient-fx" aria-hidden="true" />
              <div className={`reel-cut-flash ${cutFlash ? "show" : ""}`} />
              <div className="reel-overlay-gradient" />

              {heartBurst && <span className="double-click-heart">❤️</span>}

              <div className="story-viewer-head">
                <div className="reel-head-pills">
                  <span className="reel-badge">
                    {paused ? "❚❚ Tạm dừng" : "● Đang phát"} ·{" "}
                    {formatSec(elapsedSec)} / {formatSec(totalSec)}
                  </span>
                  <span className="reel-angle-pill">🎥 {currentShot.label}</span>
                </div>
                <button
                  type="button"
                  className="story-ctrl-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    setViewerIndex(null);
                  }}
                  title="Đóng video"
                >
                  ✕
                </button>
              </div>

              {paused && <div className="reel-play-btn">▶</div>}

              {/* Nút chuyển video trước / sau */}
              <button
                type="button"
                className="story-nav-zone prev"
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrevReel();
                }}
                aria-label="Video trước"
              >
                ‹
              </button>
              <button
                type="button"
                className="story-nav-zone next"
                onClick={(e) => {
                  e.stopPropagation();
                  handleNextReel();
                }}
                aria-label="Video tiếp theo"
              >
                ›
              </button>

              {/* Cột tương tác bên phải + Đĩa nhạc xoay kiểu Reels */}
              <div
                className="reel-side-actions"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  className={`reel-action-btn ${
                    activeReel.liked ? "liked" : ""
                  }`}
                  onClick={() => onToggleLikeReel(activeReel.id)}
                  title={
                    activeReel.liked
                      ? "Bấm lại để bỏ tim (mỗi người tối đa 1 lần)"
                      : "Thả tim video"
                  }
                >
                  <span>{activeReel.liked ? "❤️" : "🤍"}</span>
                  <small>{activeReel.likes}</small>
                </button>

                <button
                  type="button"
                  className="reel-action-btn"
                  onClick={() => setShareOpen((prev) => !prev)}
                  title="Chia sẻ video cho bạn bè"
                >
                  <PaperPlaneIcon />
                  <small>Gửi</small>
                </button>

                <div
                  className={`reel-vinyl-disc ${!paused ? "spinning" : ""}`}
                  style={{ background: activeReel.avatarBg }}
                  title={activeReel.music}
                >
                  <span>🎵</span>
                </div>
              </div>

              {shareOpen && (
                <div
                  className="reel-share-sheet"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="share-popover-head">
                    <strong>Chia sẻ video cho bạn bè</strong>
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
                      const key = `${activeReel.id}-${friend.id}`;
                      const isSent = Boolean(sentMap[key]);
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
                            onClick={() => handleShareTo(activeReel, friend.id)}
                          >
                            {isSent ? "✓ Đã gửi" : "Gửi"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="reel-bottom-info">
                <div className="reel-author-row">
                  <div
                    className="avatar-circle avatar-sm"
                    style={{ background: activeReel.avatarBg }}
                  >
                    {activeReel.avatarText}
                  </div>
                  <strong>{activeReel.author}</strong>
                </div>
                <p>{activeReel.title}</p>
                <div className="reel-music-bar">
                  <div className={`reel-eq-bars ${!paused ? "playing" : ""}`}>
                    <span />
                    <span />
                    <span />
                  </div>
                  <span>{activeReel.music}</span>
                </div>
              </div>

              {/* Thanh tiến trình 4 phân đoạn góc quay */}
              <div className="reel-progress-track">
                <div
                  className="reel-progress-fill"
                  style={{
                    width: `${((elapsedSec + 1) / totalSec) * 100}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default ReelsTab;

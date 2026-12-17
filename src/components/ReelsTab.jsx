import { useEffect, useState } from "react";

// Icon máy bay giấy chuẩn Instagram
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

// Mục Video ngắn AI (Reels) phong cách Instagram: chuyển cảnh mượt giữa 2 khung hình AI dọc 9:16 + đồng hồ chạy thật + chia sẻ cho bạn bè
function ReelsTab({ reels, friends, onLikeReel, onShareReelToFriend }) {
  const [playingId, setPlayingId] = useState(reels[0]?.id || null);
  const [elapsedMap, setElapsedMap] = useState({});
  const [shareReelId, setShareReelId] = useState(null);
  const [sentMap, setSentMap] = useState({});

  // Bộ đếm giây chạy thực tế cho video ngắn đang phát
  useEffect(() => {
    if (!playingId) return;
    const activeReel = reels.find((r) => r.id === playingId);
    const maxSec = activeReel?.durationSec || 12;

    const timer = setInterval(() => {
      setElapsedMap((prev) => {
        const cur = prev[playingId] || 0;
        return { ...prev, [playingId]: cur >= maxSec ? 0 : cur + 1 };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [playingId, reels]);

  function formatSec(sec) {
    return `0:${String(sec).padStart(2, "0")}`;
  }

  function handleShareTo(reel, friendId) {
    onShareReelToFriend(reel, friendId);
    setSentMap((prev) => ({ ...prev, [`${reel.id}-${friendId}`]: true }));
  }

  return (
    <section className="reels-section">
      <div className="panel-card section-banner">
        <div>
          <h2 className="section-title">🎬 Video ngắn AI (Reels)</h2>
          <p className="section-sub">
            Video ngắn dựng bằng AI · Bấm vào khung hình để phát hoặc tạm dừng
          </p>
        </div>
      </div>

      <div className="reels-grid">
        {reels.map((reel) => {
          const isPlaying = playingId === reel.id;
          const totalSec = reel.durationSec || 12;
          const curSec = elapsedMap[reel.id] || 0;
          const showSecondScene = curSec >= Math.floor(totalSec / 2);
          const progressPct = Math.min(100, (curSec / totalSec) * 100);

          return (
            <article key={reel.id} className="reel-card">
              <div
                className={`reel-stage ${isPlaying ? "playing" : ""} effect-${
                  reel.effect || "sparkle"
                }`}
                onClick={() => setPlayingId(isPlaying ? null : reel.id)}
              >
                {/* Khung cảnh AI 1 */}
                <img
                  src={reel.frameA || reel.poster}
                  alt={reel.title}
                  className={`reel-poster-img scene-a ${
                    !showSecondScene ? "visible" : ""
                  }`}
                />
                {/* Khung cảnh AI 2 chuyển mượt như video ngắn */}
                {reel.frameB && (
                  <img
                    src={reel.frameB}
                    alt={`${reel.title} - cảnh 2`}
                    className={`reel-poster-img scene-b ${
                      showSecondScene ? "visible" : ""
                    }`}
                  />
                )}

                <div className="reel-ambient-fx" aria-hidden="true" />
                <div className="reel-overlay-gradient" />

                {/* Trạng thái phát + bộ đếm thời gian */}
                <div className="reel-top-bar">
                  <span className="reel-badge">
                    {isPlaying ? "● Đang phát" : "❚❚ Tạm dừng"} ·{" "}
                    {formatSec(curSec)} / {formatSec(totalSec)}
                  </span>
                  <span className="reel-ai-pill">✨ AI Reel</span>
                </div>

                {!isPlaying && (
                  <div className="reel-play-btn" aria-hidden="true">
                    ▶
                  </div>
                )}

                {/* Thanh tiến trình chạy theo giây */}
                <div className="reel-progress-track">
                  <div
                    className="reel-progress-fill"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>

                {/* Cột nút tương tác bên phải chuẩn Instagram Reels */}
                <div
                  className="reel-side-actions"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    className={`reel-action-btn ${reel.liked ? "liked" : ""}`}
                    onClick={() => onLikeReel(reel.id)}
                    title="Thả tim video ngắn"
                  >
                    <span>{reel.liked ? "❤️" : "🤍"}</span>
                    <small>{reel.likes}</small>
                  </button>

                  <button
                    type="button"
                    className="reel-action-btn"
                    onClick={() =>
                      setShareReelId((prev) =>
                        prev === reel.id ? null : reel.id
                      )
                    }
                    title="Chia sẻ video cho bạn bè"
                  >
                    <PaperPlaneIcon />
                    <small>Gửi</small>
                  </button>
                </div>

                {/* Bảng chọn bạn bè để chia sẻ video ngắn */}
                {shareReelId === reel.id && (
                  <div
                    className="reel-share-sheet"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="share-popover-head">
                      <strong>Chia sẻ video cho bạn bè</strong>
                      <button
                        type="button"
                        className="ig-dropdown-close"
                        onClick={() => setShareReelId(null)}
                      >
                        ✕
                      </button>
                    </div>
                    <div className="share-friends-list">
                      {friends.map((friend) => {
                        const key = `${reel.id}-${friend.id}`;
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
                              onClick={() => handleShareTo(reel, friend.id)}
                            >
                              {isSent ? "✓ Đã gửi" : "Gửi"}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Thông tin tác giả & mô tả phía dưới */}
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
                  <span className="reel-music-inline">🎵 {reel.music}</span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default ReelsTab;

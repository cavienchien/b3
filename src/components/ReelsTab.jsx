import { useState } from "react";

// Mục Video ngắn (Reels) phong cách Instagram chạy hoàn toàn offline với ảnh nền động & tương tác thả tim
function ReelsTab({ reels, onLikeReel, onOpenChat }) {
  const [playingId, setPlayingId] = useState(reels[0]?.id || null);

  return (
    <section className="reels-section">
      <div className="panel-card section-banner">
        <div>
          <h2 className="section-title">🎬 Video ngắn</h2>
          <p className="section-sub">
            Khoảnh khắc ngắn của lớp Ứng dụng Web · Bấm vào video để phát / tạm dừng
          </p>
        </div>
      </div>

      <div className="reels-list">
        {reels.map((reel) => {
          const isPlaying = playingId === reel.id;
          return (
            <article key={reel.id} className="reel-card">
              <div
                className={`reel-stage ${isPlaying ? "playing" : ""}`}
                onClick={() => setPlayingId(isPlaying ? null : reel.id)}
              >
                <img
                  src={reel.poster}
                  alt={reel.title}
                  className="reel-poster-img"
                />
                <div className="reel-overlay-gradient" />

                {/* Trạng thái phát / tạm dừng */}
                <div className="reel-top-bar">
                  <span className="reel-badge">
                    {isPlaying ? "● Đang phát" : "❚❚ Tạm dừng"} · {reel.duration}
                  </span>
                  <span className="reel-music-tag">🎵 {reel.music}</span>
                </div>

                {!isPlaying && (
                  <div className="reel-play-btn" aria-hidden="true">
                    ▶
                  </div>
                )}

                {/* Thanh tiến trình chạy khi đang phát */}
                <div className="reel-progress-track">
                  <div
                    className={`reel-progress-fill ${isPlaying ? "running" : ""}`}
                  />
                </div>

                {/* Cột nút tương tác bên phải y chang Instagram Reels */}
                <div
                  className="reel-side-actions"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    className={`reel-action-btn ${reel.liked ? "liked" : ""}`}
                    onClick={() => onLikeReel(reel.id)}
                    title="Thả tim video"
                  >
                    <span>{reel.liked ? "❤️" : "🤍"}</span>
                    <small>{reel.likes}</small>
                  </button>

                  {reel.authorId && (
                    <button
                      type="button"
                      className="reel-action-btn"
                      onClick={() => onOpenChat(reel.authorId)}
                      title={`Nhắn tin cho ${reel.author}`}
                    >
                      <span>💬</span>
                      <small>Nhắn</small>
                    </button>
                  )}
                </div>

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

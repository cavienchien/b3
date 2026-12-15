// Trang cá nhân phong cách Yope (giữ nguyên giao diện trưng bày, khóa các chức năng chỉnh sửa/tải ảnh ngoài Buổi 5)

const WALL_THEMES = [
  { id: "pink", swatch: "#ff4fa3" },
  { id: "violet", swatch: "#8b5cf6" },
  { id: "ocean", swatch: "#06b6d4" },
  { id: "sunset", swatch: "#f97316" },
];

function YopeProfileSpace({ profile }) {
  return (
    <section className="yope-space">
      {/* 1. COSMIC HERO SECTION */}
      <div className="cosmic-hero">
        <div className="cosmic-planet planet-one" />
        <div className="cosmic-planet planet-two" />

        <div className="hero-top-actions">
          <button
            type="button"
            className="btn-ghost hero-edit-btn ui-locked"
            disabled
            title="Chỉ hiển thị giao diện ở Buổi 5"
          >
            ✏️ Tuỳ chỉnh hồ sơ
          </button>
        </div>

        <div className="hero-avatar-wrap">
          <div
            className="yope-main-avatar"
            style={{ background: profile.avatarBg }}
          >
            {profile.avatarImage ? (
              <img src={profile.avatarImage} alt={profile.name} />
            ) : (
              <span>{profile.avatarEmoji || profile.avatarText}</span>
            )}
          </div>

          <span
            className="avatar-upload-badge ui-locked"
            title="Chỉ hiển thị giao diện ở Buổi 5"
          >
            📷
          </span>

          <div className="status-speech-bubble">{profile.statusBubble}</div>
        </div>

        <div className="neon-name-tag">{profile.name}</div>
        <p className="yope-handle">{profile.handle}</p>

        <div className="hero-stats-bar">
          <div>
            <strong>{profile.wallPhotos.length}</strong>
            <span>Ảnh kỷ niệm</span>
          </div>
          <div>
            <strong>{profile.interests.length}</strong>
            <span>Sở thích</span>
          </div>
          <div>
            <strong>5</strong>
            <span>Bài viết lớp</span>
          </div>
        </div>
      </div>

      {/* 2. PHẦN TỰ BẠCH & SỞ THÍCH (2 CỘT) */}
      <div className="bio-interest-grid">
        <div className="panel-card yope-bio-box">
          <h3 className="sub-heading">💭 Tự bạch của mình</h3>
          <ul className="bio-list">
            {profile.bios.map((item, index) => (
              <li key={index} className="bio-chip">
                ✦ {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="panel-card yope-interest-box">
          <h3 className="sub-heading">💖 Sở thích & Thần tượng</h3>
          <div className="interest-circles-grid">
            {profile.interests.map((item) => (
              <div key={item.id} className="interest-item">
                <div
                  className="interest-avatar"
                  style={{ background: item.bg }}
                >
                  {item.emoji}
                </div>
                <span>{item.name}</span>
              </div>
            ))}

            <button
              type="button"
              className="interest-item add-interest-trigger ui-locked"
              disabled
              title="Chỉ hiển thị giao diện ở Buổi 5"
            >
              <div className="interest-avatar add-circle">+</div>
              <span>Thêm sở thích</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3. TƯỜNG KỶ NIỆM "MY WALL" */}
      <div className="my-wall-section">
        <div className="wall-top-strip">
          <div className="wall-privacy-strip">🔒 khu vực chỉ bạn bè thấy</div>

          <div className="wall-theme-picker" title="Giao diện mẫu">
            {WALL_THEMES.map((theme) => (
              <button
                key={theme.id}
                type="button"
                className={`theme-dot ui-locked ${
                  theme.id === "pink" ? "active" : ""
                }`}
                style={{ background: theme.swatch }}
                disabled
              />
            ))}
          </div>
        </div>

        <div className="wall-pin-bar">
          📌 tóm tắt: góc lưu giữ kỷ niệm, ảnh dìm và những ngày thiếu ngủ của{" "}
          {profile.name}
        </div>

        <div className="wall-header-row">
          <h2 className="wall-art-title">MY WALL</h2>
          <button
            type="button"
            className="wall-view-all-btn ui-locked"
            disabled
          >
            xem tất cả ảnh ({profile.wallPhotos.length}) &gt;
          </button>
        </div>

        <div className="wall-upload-bar">
          <input
            type="text"
            placeholder="Nhập chú thích ngắn... (mở ở buổi sau)"
            disabled
            className="ui-locked"
          />
          <button type="button" className="wall-upload-btn ui-locked" disabled>
            + Tải ảnh lên tường
          </button>
        </div>

        <div className="scrapbook-grid">
          {profile.wallPhotos.map((photo) => (
            <div
              key={photo.id}
              className={`scrapbook-card ${
                photo.borderType === "neon" ? "border-neon" : "border-white"
              }`}
              style={{ transform: `rotate(${photo.rotate}deg)` }}
            >
              {photo.sticker && (
                <span className="wall-sticker-badge">{photo.sticker}</span>
              )}

              <div className="scrapbook-media">
                {photo.image ? (
                  <img src={photo.image} alt={photo.caption} />
                ) : (
                  <div
                    className="scrapbook-placeholder"
                    style={{ background: photo.bg }}
                  >
                    <span>{photo.emoji || "✨"}</span>
                  </div>
                )}
              </div>

              <div className="scrapbook-meta">
                <div>
                  <strong>{photo.caption}</strong>
                  <span className="wall-date"> · {photo.date}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default YopeProfileSpace;

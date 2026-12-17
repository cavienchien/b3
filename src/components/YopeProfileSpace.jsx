import { useState } from "react";

const INTEREST_GRADIENTS = [
  "linear-gradient(135deg, #ec4899, #8b5cf6)",
  "linear-gradient(135deg, #06b6d4, #2563eb)",
  "linear-gradient(135deg, #f59e0b, #ef4444)",
  "linear-gradient(135deg, #10b981, #0ea5e9)",
];

const WALL_STICKERS = ["", "✨", "🦋", "🎀", "💖", "🔥"];

// Trang cá nhân phong cách Yope + mục Cài đặt riêng của người dùng để đổi nền Trắng / Đen
function YopeProfileSpace({
  profile,
  savedPosts,
  theme,
  onChangeTheme,
  onUpdateProfile,
  onToggleSavePost,
  onResetData,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const [nameInput, setNameInput] = useState(profile.name);
  const [statusInput, setStatusInput] = useState(profile.statusBubble);
  const [biosText, setBiosText] = useState(profile.bios.join("\n"));

  const [showAddInterest, setShowAddInterest] = useState(false);
  const [interestName, setInterestName] = useState("");
  const [interestEmoji, setInterestEmoji] = useState("⭐");

  const [profileTab, setProfileTab] = useState("wall"); // "wall" | "saved"
  const [wallCaption, setWallCaption] = useState("");
  const [viewAllWall, setViewAllWall] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState(null);

  function handleStartEdit() {
    setNameInput(profile.name);
    setStatusInput(profile.statusBubble);
    setBiosText(profile.bios.join("\n"));
    setShowSettings(false);
    setIsEditing(true);
  }

  function handleToggleSettings() {
    setIsEditing(false);
    setShowSettings((prev) => !prev);
  }

  function handleSaveProfile(e) {
    e.preventDefault();
    const cleanedBios = biosText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    onUpdateProfile({
      ...profile,
      name: nameInput.trim() || profile.name,
      statusBubble: statusInput.trim() || "hello i'm here",
      bios: cleanedBios.length > 0 ? cleanedBios : profile.bios,
    });
    setIsEditing(false);
  }

  function handleChangeAvatar(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      onUpdateProfile({
        ...profile,
        avatarImage: reader.result,
      });
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  function handleAddInterest(e) {
    e.preventDefault();
    if (!interestName.trim()) return;

    const nextBg =
      INTEREST_GRADIENTS[profile.interests.length % INTEREST_GRADIENTS.length];
    const newItem = {
      id: `int-${Date.now()}`,
      name: interestName.trim(),
      emoji: interestEmoji.trim() || "⭐",
      bg: nextBg,
    };

    onUpdateProfile({
      ...profile,
      interests: [...profile.interests, newItem],
    });
    setInterestName("");
    setInterestEmoji("⭐");
    setShowAddInterest(false);
  }

  function handleUploadWallPhoto(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const count = profile.wallPhotos.length;
      const angles = [-4, 3, -2, 4, -3, 2];
      const today = new Date();
      const dateStr = `${String(today.getDate()).padStart(2, "0")}/${String(
        today.getMonth() + 1
      ).padStart(2, "0")}`;

      const newPhoto = {
        id: `wall-${Date.now()}`,
        caption: wallCaption.trim() || "Khoảnh khắc mới",
        date: dateStr,
        rotate: angles[count % angles.length],
        borderType: count % 2 === 0 ? "neon" : "white",
        bg: "linear-gradient(135deg, #312e81, #ec4899)",
        emoji: "📸",
        sticker: "✨",
        image: reader.result,
      };

      onUpdateProfile({
        ...profile,
        wallPhotos: [newPhoto, ...profile.wallPhotos],
      });
      setWallCaption("");
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  function handleCycleSticker(photoId) {
    const updatedPhotos = profile.wallPhotos.map((photo) => {
      if (photo.id !== photoId) return photo;
      const idx = WALL_STICKERS.indexOf(photo.sticker || "");
      const nextSticker = WALL_STICKERS[(idx + 1) % WALL_STICKERS.length];
      return { ...photo, sticker: nextSticker };
    });
    onUpdateProfile({ ...profile, wallPhotos: updatedPhotos });
  }

  function handleDeleteWallPhoto(photoId) {
    const updatedPhotos = profile.wallPhotos.filter((p) => p.id !== photoId);
    onUpdateProfile({ ...profile, wallPhotos: updatedPhotos });
  }

  return (
    <section className="yope-space">
      {/* 1. COSMIC HERO SECTION */}
      <div className="cosmic-hero">
        <div className="cosmic-planet planet-one" />
        <div className="cosmic-planet planet-two" />

        <div className="hero-top-actions">
          <button
            type="button"
            className="btn-ghost hero-edit-btn"
            onClick={() => (isEditing ? setIsEditing(false) : handleStartEdit())}
          >
            {isEditing ? "Đóng chỉnh sửa" : "✏️ Tuỳ chỉnh hồ sơ"}
          </button>

          {/* Mục Cài đặt riêng trong Trang cá nhân (chỉ chủ tài khoản chỉnh được nền Trắng / Đen) */}
          <button
            type="button"
            className={`btn-ghost hero-edit-btn ${showSettings ? "active" : ""}`}
            onClick={handleToggleSettings}
          >
            ⚙️ Cài đặt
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

          <label
            className="avatar-upload-badge"
            title="Đổi ảnh đại diện từ máy tính"
          >
            📷
            <input
              type="file"
              accept="image/*"
              hidden
              onChange={handleChangeAvatar}
            />
          </label>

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
            <strong>{savedPosts.length}</strong>
            <span>Bài đã lưu</span>
          </div>
        </div>

        {/* Bảng Cài đặt cá nhân: Chuyển nền Trắng / Đen & Đặt lại dữ liệu */}
        {showSettings && (
          <div className="profile-settings-panel">
            <div className="settings-head">
              <strong>⚙️ Cài đặt cá nhân</strong>
              <span>Chỉ chủ tài khoản có thể tuỳ chỉnh giao diện</span>
            </div>

            <div className="theme-choice-grid">
              <button
                type="button"
                className={`theme-choice-btn ${
                  theme === "light" ? "selected" : ""
                }`}
                onClick={() => onChangeTheme("light")}
              >
                <span className="theme-swatch light" />
                <div>
                  <strong>☀️ Nền trắng</strong>
                  <small>Giao diện sáng chuẩn Instagram</small>
                </div>
              </button>

              <button
                type="button"
                className={`theme-choice-btn ${
                  theme === "dark" ? "selected" : ""
                }`}
                onClick={() => onChangeTheme("dark")}
              >
                <span className="theme-swatch dark" />
                <div>
                  <strong>🌙 Nền đen</strong>
                  <small>Giao diện tối dịu mắt ban đêm</small>
                </div>
              </button>
            </div>

            <div className="settings-footer-row">
              <button
                type="button"
                className="reset-btn"
                onClick={onResetData}
              >
                ↺ Khôi phục dữ liệu mẫu ban đầu
              </button>
            </div>
          </div>
        )}

        {/* Form chỉnh sửa hồ sơ */}
        {isEditing && (
          <form className="yope-edit-form" onSubmit={handleSaveProfile}>
            <div className="edit-field">
              <label>Tên hiển thị</label>
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
              />
            </div>
            <div className="edit-field">
              <label>Bong bóng trạng thái</label>
              <input
                type="text"
                value={statusInput}
                onChange={(e) => setStatusInput(e.target.value)}
              />
            </div>
            <div className="edit-field">
              <label>Danh sách tự bạch (mỗi dòng 1 câu)</label>
              <textarea
                rows={3}
                value={biosText}
                onChange={(e) => setBiosText(e.target.value)}
              />
            </div>
            <button type="submit" className="btn-primary">
              Lưu thay đổi
            </button>
          </form>
        )}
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
              className="interest-item add-interest-trigger"
              onClick={() => setShowAddInterest((prev) => !prev)}
            >
              <div className="interest-avatar add-circle">+</div>
              <span>Thêm sở thích</span>
            </button>
          </div>

          {showAddInterest && (
            <form className="add-interest-form" onSubmit={handleAddInterest}>
              <input
                type="text"
                className="emoji-input"
                maxLength={2}
                value={interestEmoji}
                onChange={(e) => setInterestEmoji(e.target.value)}
                title="Biểu tượng"
              />
              <input
                type="text"
                placeholder="Tên sở thích / idol..."
                value={interestName}
                onChange={(e) => setInterestName(e.target.value)}
              />
              <button type="submit" className="btn-mini">
                Thêm
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Thanh chuyển tab: MY WALL / Bài viết đã lưu */}
      <div className="profile-sub-tabs">
        <button
          type="button"
          className={`sub-tab-btn ${profileTab === "wall" ? "active" : ""}`}
          onClick={() => setProfileTab("wall")}
        >
          🖼️ Tường kỷ niệm MY WALL
        </button>
        <button
          type="button"
          className={`sub-tab-btn ${profileTab === "saved" ? "active" : ""}`}
          onClick={() => setProfileTab("saved")}
        >
          🔖 Bài viết đã lưu ({savedPosts.length})
        </button>
      </div>

      {/* 3A. TƯỜNG KỶ NIỆM "MY WALL" */}
      {profileTab === "wall" ? (
        <div className="my-wall-section">
          <div className="wall-top-strip">
            <div className="wall-privacy-strip">🔒 khu vực chỉ bạn bè thấy</div>
          </div>

          <div className="wall-pin-bar">
            📌 tóm tắt: góc lưu giữ kỷ niệm, góc học tập và hành trình chinh phục
            React của {profile.name}
          </div>

          <div className="wall-header-row">
            <h2 className="wall-art-title">MY WALL</h2>
            <button
              type="button"
              className="wall-view-all-btn"
              onClick={() => setViewAllWall((prev) => !prev)}
            >
              {viewAllWall
                ? "kiểu cắt dán nghiêng"
                : `xem tất cả ảnh (${profile.wallPhotos.length}) >`}
            </button>
          </div>

          <div className="wall-upload-bar">
            <input
              type="text"
              placeholder="Nhập chú thích ngắn trước khi tải ảnh..."
              value={wallCaption}
              onChange={(e) => setWallCaption(e.target.value)}
            />
            <label className="wall-upload-btn">
              + Tải ảnh lên tường
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={handleUploadWallPhoto}
              />
            </label>
          </div>

          <div
            className={`scrapbook-grid ${viewAllWall ? "straight-grid" : ""}`}
          >
            {profile.wallPhotos.map((photo) => (
              <div
                key={photo.id}
                className={`scrapbook-card ${
                  photo.borderType === "neon" ? "border-neon" : "border-white"
                }`}
                style={{
                  transform: viewAllWall ? "none" : `rotate(${photo.rotate}deg)`,
                }}
              >
                {photo.sticker && (
                  <span className="wall-sticker-badge">{photo.sticker}</span>
                )}

                <div
                  className="scrapbook-media"
                  onClick={() => setLightboxPhoto(photo)}
                  title="Bấm để phóng to ảnh"
                >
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
                  <div className="wall-card-tools">
                    <button
                      type="button"
                      className="wall-tool-btn"
                      title="Đổi sticker trang trí"
                      onClick={() => handleCycleSticker(photo.id)}
                    >
                      ✨
                    </button>
                    <button
                      type="button"
                      className="wall-tool-btn"
                      title="Xóa ảnh này"
                      onClick={() => handleDeleteWallPhoto(photo.id)}
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="panel-card saved-posts-box">
          <h3 className="sub-heading">🔖 Bộ sưu tập bài viết đã lưu</h3>
          {savedPosts.length === 0 ? (
            <p className="empty-saved-text">
              Chưa có bài viết nào được lưu. Hãy bấm nút <strong>🔖 Lưu</strong>{" "}
              ở Bảng tin để lưu lại những bài hay nhé!
            </p>
          ) : (
            <div className="saved-posts-list">
              {savedPosts.map((post) => (
                <div key={post.id} className="saved-post-item">
                  {post.image && (
                    <img
                      src={post.image}
                      alt={post.content}
                      className="saved-post-thumb"
                    />
                  )}
                  <div className="saved-post-info">
                    <strong>
                      {post.author} <span>· {post.time}</span>
                    </strong>
                    <p>{post.content}</p>
                  </div>
                  <button
                    type="button"
                    className="btn-mini"
                    onClick={() => onToggleSavePost(post.id)}
                  >
                    Bỏ lưu
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Lightbox phóng to ảnh MY WALL */}
      {lightboxPhoto && (
        <div
          className="lightbox-overlay"
          onClick={() => setLightboxPhoto(null)}
        >
          <div
            className="lightbox-content"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="lightbox-close"
              onClick={() => setLightboxPhoto(null)}
            >
              ✕
            </button>
            {lightboxPhoto.image ? (
              <img src={lightboxPhoto.image} alt={lightboxPhoto.caption} />
            ) : (
              <div
                className="lightbox-fallback"
                style={{ background: lightboxPhoto.bg }}
              >
                {lightboxPhoto.emoji}
              </div>
            )}
            <div className="lightbox-caption">
              <strong>{lightboxPhoto.caption}</strong>
              <span>{lightboxPhoto.date}</span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default YopeProfileSpace;

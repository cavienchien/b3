/* ============================================================================
   FILE: src/components/YopeProfileSpace.jsx — TRANG CÁ NHÂN PHONG CÁCH YOPE
   Gồm 3 phần chính:
   - [PHẦN 1] Cosmic Hero: Trạng thái hoạt động (Đang hoạt động / Đã tắt), nút Sửa hồ sơ,
              nút mở Trang Cài đặt riêng (⚙️), đổi Avatar từ máy, thống kê Follow/Follower/Bạn bè kiểu TikTok
   - [PHẦN 2] Tự bạch động lực học tập & Lưới sở thích (+ Thêm sở thích)
   - [PHẦN 3] Tab chuyển đổi giữa MY WALL (tải ảnh, phóng to Lightbox, sticker, xóa) & Bài viết đã lưu
   ============================================================================ */
import { useState } from "react";

const INTEREST_GRADIENTS = [
  "linear-gradient(135deg, #ec4899, #8b5cf6)",
  "linear-gradient(135deg, #06b6d4, #2563eb)",
  "linear-gradient(135deg, #f59e0b, #ef4444)",
  "linear-gradient(135deg, #10b981, #0ea5e9)",
];

const WALL_STICKERS = ["", "✨", "🦋", "🎀", "💖", "🔥"];

// Trang cá nhân: hệ thống Follow & Bạn bè giống TikTok (Đang follow / Follower / Bạn bè), trạng thái hoạt động, nút mở trang Cài đặt riêng
function YopeProfileSpace({
  profile,
  friends,
  followingIds,
  savedPosts,
  showActivityStatus,
  onToggleFollow,
  onOpenSettings,
  onOpenDirect,
  onUpdateProfile,
  onToggleSavePost,
}) {
  const [isEditing, setIsEditing] = useState(false);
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

  // Modal danh sách Follow / Follower / Bạn bè giống TikTok
  const [socialModalTab, setSocialModalTab] = useState(null); // null | "following" | "followers" | "friends"

  const followingList = friends.filter((f) => followingIds.includes(f.id));
  const followersList = friends.filter((f) => f.followsMe);
  const mutualFriendsList = friends.filter(
    (f) => f.followsMe && followingIds.includes(f.id)
  );

  function getFollowLabel(user) {
    const iFollow = followingIds.includes(user.id);
    if (iFollow && user.followsMe) return "🤝 Bạn bè";
    if (iFollow) return "✓ Đang follow";
    if (user.followsMe) return "Follow lại";
    return "+ Follow";
  }

  function handleStartEdit() {
    setNameInput(profile.name);
    setStatusInput(profile.statusBubble);
    setBiosText(profile.bios.join("\n"));
    setIsEditing(true);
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

  const activeSocialList =
    socialModalTab === "following"
      ? followingList
      : socialModalTab === "followers"
      ? followersList
      : mutualFriendsList;

  return (
    <section className="yope-space">
      {/* 1. COSMIC HERO SECTION */}
      <div className="cosmic-hero">
        <div className="cosmic-planet planet-one" />
        <div className="cosmic-planet planet-two" />

        <div className="hero-top-actions">
          {/* Trạng thái hoạt động y chang Instagram thật */}
          <span
            className={`activity-status-pill ${
              showActivityStatus ? "online" : "offline"
            }`}
          >
            <span className="status-led" />
            {showActivityStatus ? "Đang hoạt động" : "Đã tắt trạng thái"}
          </span>

          <div className="hero-right-btns">
            <button
              type="button"
              className="btn-ghost hero-edit-btn"
              onClick={() =>
                isEditing ? setIsEditing(false) : handleStartEdit()
              }
            >
              {isEditing ? "Đóng sửa" : "✏️ Sửa hồ sơ"}
            </button>

            {/* Mở sang TRANG CÀI ĐẶT RIÊNG giống Instagram */}
            <button
              type="button"
              className="btn-ghost hero-edit-btn"
              onClick={onOpenSettings}
            >
              ⚙️ Cài đặt
            </button>
          </div>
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

          {showActivityStatus && <span className="hero-online-dot" />}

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

        {/* Thanh thống kê Follow & Bạn bè kiểu TikTok (bấm vào từng mục để xem & quản lý) */}
        <div className="hero-stats-bar tiktok-stats">
          <button
            type="button"
            className="hero-stat-btn"
            onClick={() => setSocialModalTab("following")}
          >
            <strong>{followingList.length}</strong>
            <span>Đang follow</span>
          </button>
          <button
            type="button"
            className="hero-stat-btn"
            onClick={() => setSocialModalTab("followers")}
          >
            <strong>{followersList.length}</strong>
            <span>Follower</span>
          </button>
          <button
            type="button"
            className="hero-stat-btn"
            onClick={() => setSocialModalTab("friends")}
          >
            <strong>{mutualFriendsList.length}</strong>
            <span>Bạn bè</span>
          </button>
        </div>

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

      {/* 2. PHẦN TỰ BẠCH & SỞ THÍCH */}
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
              ở Trang chủ để lưu lại những bài hay nhé!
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

      {/* Modal quản lý Follow / Follower / Bạn bè giống TikTok */}
      {socialModalTab && (
        <div
          className="lightbox-overlay"
          onClick={() => setSocialModalTab(null)}
        >
          <div
            className="activity-detail-modal social-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="share-popover-head">
              <strong>Kết nối của {profile.name}</strong>
              <button
                type="button"
                className="ig-dropdown-close"
                onClick={() => setSocialModalTab(null)}
              >
                ✕
              </button>
            </div>

            <div className="social-modal-tabs">
              <button
                type="button"
                className={socialModalTab === "following" ? "active" : ""}
                onClick={() => setSocialModalTab("following")}
              >
                Đang follow ({followingList.length})
              </button>
              <button
                type="button"
                className={socialModalTab === "followers" ? "active" : ""}
                onClick={() => setSocialModalTab("followers")}
              >
                Follower ({followersList.length})
              </button>
              <button
                type="button"
                className={socialModalTab === "friends" ? "active" : ""}
                onClick={() => setSocialModalTab("friends")}
              >
                Bạn bè ({mutualFriendsList.length})
              </button>
            </div>

            <div className="social-users-list">
              {activeSocialList.length === 0 ? (
                <p className="empty-saved-text">Danh sách đang trống.</p>
              ) : (
                activeSocialList.map((user) => {
                  const isMutual =
                    user.followsMe && followingIds.includes(user.id);
                  return (
                    <div key={user.id} className="social-user-row">
                      <div className="fb-chat-avatar-wrap">
                        <div
                          className="avatar-circle avatar-sm"
                          style={{ background: user.avatarBg }}
                        >
                          {user.avatarText}
                        </div>
                        {showActivityStatus && user.online && (
                          <span className="fb-online-dot" />
                        )}
                      </div>
                      <div className="classmate-info">
                        <strong>{user.name}</strong>
                        <span>{user.handle}</span>
                      </div>
                      <div className="social-row-actions">
                        <button
                          type="button"
                          className={`btn-mini ${
                            followingIds.includes(user.id)
                              ? ""
                              : "follow-accent-btn"
                          }`}
                          onClick={() => onToggleFollow(user.id)}
                        >
                          {getFollowLabel(user)}
                        </button>
                        {isMutual && (
                          <button
                            type="button"
                            className="btn-mini"
                            onClick={() => {
                              setSocialModalTab(null);
                              onOpenDirect(user.id);
                            }}
                            title="Nhắn tin với Bạn bè"
                          >
                            💬
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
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

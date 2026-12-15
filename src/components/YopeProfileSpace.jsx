import { useState } from "react";

const INTEREST_GRADIENTS = [
  "linear-gradient(135deg, #ec4899, #8b5cf6)",
  "linear-gradient(135deg, #06b6d4, #2563eb)",
  "linear-gradient(135deg, #f59e0b, #ef4444)",
  "linear-gradient(135deg, #10b981, #0ea5e9)",
];

function YopeProfileSpace({ profile, onUpdateProfile }) {
  // State cho khung "Tuỳ chỉnh hồ sơ"
  const [isEditing, setIsEditing] = useState(false);
  const [nameInput, setNameInput] = useState(profile.name);
  const [statusInput, setStatusInput] = useState(profile.statusBubble);
  const [biosText, setBiosText] = useState(profile.bios.join("\n"));

  // State cho ô "+ Thêm sở thích"
  const [showAddInterest, setShowAddInterest] = useState(false);
  const [interestName, setInterestName] = useState("");
  const [interestEmoji, setInterestEmoji] = useState("⭐");

  // State cho phần "MY WALL"
  const [wallCaption, setWallCaption] = useState("");
  const [viewAllWall, setViewAllWall] = useState(false);

  // Mở khung chỉnh sửa hồ sơ
  function handleStartEdit() {
    setNameInput(profile.name);
    setStatusInput(profile.statusBubble);
    setBiosText(profile.bios.join("\n"));
    setIsEditing(true);
  }

  // Lưu thông tin hồ sơ sau khi chỉnh sửa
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
      bios: cleanedBios.length > 0 ? cleanedBios : ["đi ngủ"],
    });
    setIsEditing(false);
  }

  // Thêm một sở thích mới vào lưới vòng tròn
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

  // Tải ảnh mới từ thiết bị lên tường kỷ niệm MY WALL (lưu Base64)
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
          <div className="status-speech-bubble">{profile.statusBubble}</div>
        </div>

        <div className="neon-name-tag">{profile.name}</div>
        <p className="yope-handle">{profile.handle}</p>

        {/* Form chỉnh sửa nhanh ngay trên giao diện */}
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
        {/* Cột trái: Danh sách tự bạch */}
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

        {/* Cột phải: Lưới vòng tròn sở thích / thần tượng */}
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

      {/* 3. TƯỜNG KỶ NIỆM "MY WALL" */}
      <div className="my-wall-section">
        <div className="wall-privacy-strip">🔒 khu vực chỉ bạn bè thấy</div>

        <div className="wall-pin-bar">
          📌 tóm tắt: góc lưu giữ kỷ niệm, ảnh dìm và những ngày thiếu ngủ của{" "}
          {profile.name}
        </div>

        <div className="wall-header-row">
          <h2 className="wall-art-title">MY WALL</h2>
          <button
            type="button"
            className="wall-view-all-btn"
            onClick={() => setViewAllWall((prev) => !prev)}
          >
            {viewAllWall
              ? "thu gọn góc cắt dán"
              : `xem tất cả ảnh (${profile.wallPhotos.length}) >`}
          </button>
        </div>

        {/* Thanh tải thêm ảnh mới lên MY WALL */}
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

        {/* Bố cục cắt dán tự do (Scrapbook / Collage) */}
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
                <strong>{photo.caption}</strong>
                <span>{photo.date}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default YopeProfileSpace;

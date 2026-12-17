// Thanh điều hướng bên trái (trên điện thoại thu gọn thành thanh nổi ở đáy màn hình kiểu Yope)

function SidebarNav({
  activeTab,
  onChangeTab,
  postCount,
  profile,
  onResetData,
}) {
  return (
    <aside className="sidebar-nav">
      <div className="brand-box">
        <div className="brand-logo">✉️</div>
        <div>
          <h1 className="brand-title">Châu Ngọc Minh Thư</h1>
          <p className="brand-sub">501250493</p>
        </div>
      </div>

      <nav className="nav-menu">
        <button
          type="button"
          className={`nav-btn ${activeTab === "feed" ? "active" : ""}`}
          onClick={() => onChangeTab("feed")}
        >
          <span className="nav-icon">🏠</span>
          <span className="nav-label">Bảng tin</span>
          <span className="nav-badge">{postCount}</span>
        </button>

        <button
          type="button"
          className={`nav-btn ${activeTab === "profile" ? "active" : ""}`}
          onClick={() => onChangeTab("profile")}
        >
          <span className="nav-icon">👤</span>
          <span className="nav-label">Trang cá nhân</span>
        </button>

        <button
          type="button"
          className={`nav-btn mobile-only ${
            activeTab === "explore" ? "active" : ""
          }`}
          onClick={() => onChangeTab("explore")}
        >
          <span className="nav-icon">✨</span>
          <span className="nav-label">Khám phá</span>
        </button>
      </nav>

      <div className="sidebar-footer">
        <div
          className="mini-user"
          onClick={() => onChangeTab("profile")}
          title="Xem trang cá nhân"
        >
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
              {profile.avatarEmoji || profile.avatarText}
            </div>
          )}
          <div className="mini-user-info">
            <strong>{profile.name}</strong>
            <span>{profile.handle}</span>
          </div>
        </div>

        <button
          type="button"
          className="reset-btn"
          onClick={onResetData}
          title="Khôi phục lại toàn bộ dữ liệu mẫu ban đầu"
        >
          ↺ Đặt lại dữ liệu mẫu
        </button>

        <footer className="sidebar-copy">© 2026 | Châu Ngọc Minh Thư-501250493</footer>
      </div>
    </aside>
  );
}

export default SidebarNav;

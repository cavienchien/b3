// Thanh điều hướng bên trái (trên điện thoại sẽ thu gọn thành thanh nổi ở đáy màn hình kiểu Yope)

function SidebarNav({
  activeTab,
  onChangeTab,
  postCount,
  profile,
  onResetData,
}) {
  const navItems = [
    { id: "feed", icon: "🏠", label: "Bảng tin", badge: postCount },
    { id: "profile", icon: "🪐", label: "Không gian Yope", badge: `🔥${profile.streak}` },
    { id: "chat", icon: "💬", label: "Tin nhắn", mobileOnly: true },
  ];

  return (
    <aside className="sidebar-nav">
      <div className="brand-box">
        <div className="brand-logo">✉️</div>
        <div>
          <h1 className="brand-title">Letters Social</h1>
          <p className="brand-sub">Lớp Ứng dụng Web</p>
        </div>
      </div>

      <nav className="nav-menu">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`nav-btn ${activeTab === item.id ? "active" : ""} ${
              item.mobileOnly ? "mobile-only" : ""
            }`}
            onClick={() => onChangeTab(item.id)}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
            {item.badge !== undefined && (
              <span className="nav-badge">{item.badge}</span>
            )}
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div
          className="mini-user"
          onClick={() => onChangeTab("profile")}
          title="Xem trang cá nhân"
        >
          <div
            className="avatar-circle"
            style={{ background: profile.avatarBg }}
          >
            {profile.avatarEmoji || profile.avatarText}
          </div>
          <div className="mini-user-info">
            <strong>{profile.name}</strong>
            <span>{profile.handle}</span>
          </div>
        </div>

        <button
          type="button"
          className="reset-btn"
          onClick={onResetData}
          title="Khôi phục lại dữ liệu mẫu ban đầu"
        >
          ↺ Đặt lại dữ liệu mẫu
        </button>
      </div>
    </aside>
  );
}

export default SidebarNav;

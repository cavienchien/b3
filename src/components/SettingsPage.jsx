/* ============================================================================
   FILE: src/components/SettingsPage.jsx — TRANG CÀI ĐẶT & QUYỀN RIÊNG TƯ RIÊNG BIỆT
   Mở từ nút ⚙️ Cài đặt trong Trang cá nhân, bao gồm:
   1. Giao diện ứng dụng: Chuyển đổi Nền trắng (Sáng) / Nền đen (Tối)
   2. Trạng thái hoạt động: Bật / Tắt chấm xanh Đang hoạt động giống Instagram
   3. Quyền riêng tư & Thông báo: Tài khoản riêng tư, Bật/tắt ghi nhận thông báo
   4. Quản lý dữ liệu: Khôi phục toàn bộ dữ liệu mẫu ban đầu
   ============================================================================ */

function SettingsPage({
  profile,
  theme,
  settings,
  onChangeTheme,
  onUpdateSettings,
  onResetData,
  onBack,
}) {
  return (
    <section className="settings-page">
      <div className="panel-card settings-page-header">
        <button
          type="button"
          className="btn-ghost"
          onClick={onBack}
        >
          ← Trang cá nhân
        </button>
        <div>
          <h2 className="section-title">⚙️ Cài đặt & quyền riêng tư</h2>
          <p className="section-sub">
            Tài khoản {profile.name} ({profile.handle})
          </p>
        </div>
      </div>

      {/* 1. Chế độ giao diện (Nền Trắng / Nền Đen) */}
      <div className="panel-card settings-group">
        <h3 className="sub-heading">🎨 Giao diện ứng dụng</h3>
        <p className="settings-desc">
          Chỉ chủ tài khoản mới có thể chuyển đổi nền sáng hoặc tối cho MINI SOCIAL.
        </p>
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
              <small>Sáng rõ chuẩn Instagram</small>
            </div>
          </button>

          <button
            type="button"
            className={`theme-choice-btn ${theme === "dark" ? "selected" : ""}`}
            onClick={() => onChangeTheme("dark")}
          >
            <span className="theme-swatch dark" />
            <div>
              <strong>🌙 Nền đen</strong>
              <small>Dịu mắt khi dùng ban đêm</small>
            </div>
          </button>
        </div>
      </div>

      {/* 2. Trạng thái hoạt động (y chang Instagram thật) */}
      <div className="panel-card settings-group">
        <h3 className="sub-heading">🟢 Trạng thái hoạt động</h3>

        <label className="settings-toggle-row">
          <div>
            <strong>Hiển thị trạng thái hoạt động</strong>
            <p className="settings-desc">
              Cho phép bạn bè và người bạn theo dõi thấy chấm xanh "Đang hoạt động"
              của bạn giống trên Instagram. Khi tắt, bạn cũng sẽ không thấy trạng
              thái hoạt động của người khác.
            </p>
          </div>
          <input
            type="checkbox"
            className="ig-switch"
            checked={settings.showActivityStatus}
            onChange={(e) =>
              onUpdateSettings({
                ...settings,
                showActivityStatus: e.target.checked,
              })
            }
          />
        </label>
      </div>

      {/* 3. Quyền riêng tư & Thông báo */}
      <div className="panel-card settings-group">
        <h3 className="sub-heading">🔒 Quyền riêng tư & Thông báo</h3>

        <label className="settings-toggle-row">
          <div>
            <strong>Tài khoản riêng tư</strong>
            <p className="settings-desc">
              Chỉ những người là Bạn bè / Follower được duyệt mới xem được MY WALL.
            </p>
          </div>
          <input
            type="checkbox"
            className="ig-switch"
            checked={settings.privateAccount}
            onChange={(e) =>
              onUpdateSettings({
                ...settings,
                privateAccount: e.target.checked,
              })
            }
          />
        </label>

        <label className="settings-toggle-row">
          <div>
            <strong>Thông báo hoạt động mới</strong>
            <p className="settings-desc">
              Tự động ghi nhận thông báo vào mục Trái tim khi có tương tác mới.
            </p>
          </div>
          <input
            type="checkbox"
            className="ig-switch"
            checked={settings.enableNotifications}
            onChange={(e) =>
              onUpdateSettings({
                ...settings,
                enableNotifications: e.target.checked,
              })
            }
          />
        </label>
      </div>

      {/* 4. Dữ liệu ứng dụng */}
      <div className="panel-card settings-group">
        <h3 className="sub-heading">🗂️ Quản lý dữ liệu</h3>
        <p className="settings-desc">
          Toàn bộ bài viết, hồ sơ, danh sách Follow và lịch sử tin nhắn đang được
          lưu trên trình duyệt (localStorage).
        </p>
        <button type="button" className="reset-btn" onClick={onResetData}>
          ↺ Khôi phục toàn bộ dữ liệu mẫu ban đầu
        </button>
      </div>
    </section>
  );
}

export default SettingsPage;

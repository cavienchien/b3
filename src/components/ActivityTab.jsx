// Mục Thông báo hoạt động gần đây (biểu tượng trái tim giống Instagram)

function ActivityTab({ activities, onMarkAllRead, onOpenChat }) {
  const unreadCount = activities.filter((item) => !item.read).length;

  return (
    <section className="activity-section">
      <div className="panel-card section-banner">
        <div>
          <h2 className="section-title">❤️ Hoạt động gần đây</h2>
          <p className="section-sub">
            {unreadCount > 0
              ? `Bạn có ${unreadCount} thông báo mới`
              : "Tất cả thông báo đã được xem"}
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            className="btn-ghost"
            onClick={onMarkAllRead}
          >
            ✓ Đánh dấu đã đọc
          </button>
        )}
      </div>

      <div className="panel-card activity-list-card">
        {activities.length === 0 ? (
          <p className="empty-saved-text">Chưa có hoạt động nào gần đây.</p>
        ) : (
          <ul className="activity-list">
            {activities.map((item) => (
              <li
                key={item.id}
                className={`activity-item ${item.read ? "" : "unread"}`}
              >
                <div
                  className="avatar-circle"
                  style={{ background: item.avatarBg }}
                >
                  {item.icon}
                </div>
                <div className="activity-content">
                  <p>
                    <strong>{item.actor}</strong> {item.message}
                  </p>
                  <span className="activity-time">{item.time}</span>
                </div>
                {item.friendId && (
                  <button
                    type="button"
                    className="btn-mini"
                    onClick={() => onOpenChat(item.friendId)}
                  >
                    Nhắn tin
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export default ActivityTab;

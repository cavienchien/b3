/* ============================================================================
   FILE: src/components/HoatDongGanDay.jsx — MỤC THÔNG BÁO HOẠT ĐỘNG GẦN ĐÂY (TRÁI TIM)
   - Bấm vào từng thông báo để mở hộp thoại Xem chi tiết hoạt động
   - Thông báo nào đã bấm xem sẽ TỰ ĐỘNG đánh dấu đã đọc (không cần nút thủ công)
   - Hỗ trợ nút "Đi tới nội dung →" nhảy thẳng tới bài viết / video / trang cá nhân
   ============================================================================ */
import { useState } from "react";

// Mục Hoạt động gần đây: bấm xem chi tiết hoạt động -> TỰ ĐỘNG đánh dấu đã đọc (không còn nút thủ công)
function ActivityTab({ activities, onMarkOneRead, onJumpToTarget }) {
  const [selectedActivity, setSelectedActivity] = useState(null);
  const unreadCount = activities.filter((item) => !item.read).length;

  function handleOpenDetail(item) {
    setSelectedActivity(item);
    if (!item.read) {
      onMarkOneRead(item.id);
    }
  }

  return (
    <section className="activity-section">
      <div className="panel-card section-banner">
        <div>
          <h2 className="section-title">❤️ Hoạt động gần đây</h2>
          <p className="section-sub">
            {unreadCount > 0
              ? `Còn ${unreadCount} hoạt động chưa xem · Bấm vào để xem chi tiết`
              : "Bạn đã xem hết tất cả hoạt động gần đây"}
          </p>
        </div>
      </div>

      <div className="panel-card activity-list-card">
        {activities.length === 0 ? (
          <p className="empty-saved-text">Chưa có hoạt động nào gần đây.</p>
        ) : (
          <ul className="activity-list">
            {activities.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className={`activity-item activity-btn ${
                    item.read ? "" : "unread"
                  }`}
                  onClick={() => handleOpenDetail(item)}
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
                  {item.previewImage && (
                    <img
                      src={item.previewImage}
                      alt=""
                      className="activity-thumb"
                    />
                  )}
                  <span className="activity-chevron">
                    {item.read ? "Đã xem ›" : "Chi tiết ›"}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Hộp thoại Xem chi tiết hoạt động */}
      {selectedActivity && (
        <div
          className="lightbox-overlay"
          onClick={() => setSelectedActivity(null)}
        >
          <div
            className="activity-detail-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="share-popover-head">
              <strong>Chi tiết hoạt động</strong>
              <button
                type="button"
                className="ig-dropdown-close"
                onClick={() => setSelectedActivity(null)}
              >
                ✕
              </button>
            </div>

            <div className="activity-detail-body">
              <div className="activity-detail-actor">
                <div
                  className="avatar-circle"
                  style={{ background: selectedActivity.avatarBg }}
                >
                  {selectedActivity.icon}
                </div>
                <div>
                  <strong>{selectedActivity.actor}</strong>
                  <span className="ig-time">{selectedActivity.time}</span>
                </div>
              </div>

              <p className="activity-detail-main">
                <strong>{selectedActivity.actor}</strong>{" "}
                {selectedActivity.message}
              </p>

              {selectedActivity.detailNote && (
                <div className="activity-detail-note">
                  {selectedActivity.detailNote}
                </div>
              )}

              {selectedActivity.previewImage && (
                <img
                  src={selectedActivity.previewImage}
                  alt="Ảnh hoạt động"
                  className="activity-detail-img"
                />
              )}
            </div>

            <div className="activity-detail-footer">
              <button
                type="button"
                className="btn-ghost"
                onClick={() => setSelectedActivity(null)}
              >
                Đóng
              </button>
              {selectedActivity.targetTab && (
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => {
                    onJumpToTarget(selectedActivity);
                    setSelectedActivity(null);
                  }}
                >
                  Đi tới nội dung →
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default ActivityTab;

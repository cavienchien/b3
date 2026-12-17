import { useState } from "react";

// Thanh đầu trang chuẩn Instagram cho ứng dụng MINI SOCIAL (có nút Messenger mở danh sách chat nổi + nút Đặt lại)
function TopBar({ friends, onOpenChat, onResetData, onGoHome }) {
  const [menuOpen, setMenuOpen] = useState(false);

  function handlePickFriend(friendId) {
    setMenuOpen(false);
    onOpenChat(friendId);
  }

  return (
    <header className="ig-top-bar">
      <div className="ig-top-bar-inner">
        <button
          type="button"
          className="ig-brand-btn"
          onClick={onGoHome}
          title="Về Trang chủ MINI SOCIAL"
        >
          <span className="ig-brand-mark">✦</span>
          <span className="ig-brand-stack">
            <strong className="ig-brand-name">MINI SOCIAL</strong>
            <small className="ig-brand-student">
              Châu Ngọc Minh Thư · 501250493
            </small>
          </span>
        </button>

        <div className="ig-top-actions">
          {/* Nút Messenger mở nhanh danh sách bạn bè để bật hộp chat nổi */}
          <div className="ig-msg-dropdown-wrap">
            <button
              type="button"
              className="ig-top-icon-btn"
              onClick={() => setMenuOpen((prev) => !prev)}
              title="Nhắn tin với bạn trong lớp"
              aria-label="Nhắn tin"
            >
              <svg
                viewBox="0 0 24 24"
                width="22"
                height="22"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
              </svg>
            </button>

            {menuOpen && (
              <div className="ig-msg-dropdown">
                <div className="ig-msg-dropdown-head">
                  <strong>Trò chuyện lớp học</strong>
                  <button
                    type="button"
                    className="ig-dropdown-close"
                    onClick={() => setMenuOpen(false)}
                  >
                    ✕
                  </button>
                </div>
                {friends.map((friend) => (
                  <button
                    key={friend.id}
                    type="button"
                    className="ig-msg-friend-row"
                    onClick={() => handlePickFriend(friend.id)}
                  >
                    <div className="fb-chat-avatar-wrap">
                      <div
                        className="avatar-circle avatar-sm"
                        style={{ background: friend.avatarBg }}
                      >
                        {friend.avatarText}
                      </div>
                      {friend.online && <span className="fb-online-dot" />}
                    </div>
                    <div className="classmate-info">
                      <strong>{friend.name}</strong>
                      <span>{friend.status}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            className="ig-top-icon-btn"
            onClick={onResetData}
            title="Đặt lại dữ liệu mẫu ban đầu"
            aria-label="Đặt lại dữ liệu mẫu"
          >
            ↺
          </button>
        </div>
      </div>
    </header>
  );
}

export default TopBar;

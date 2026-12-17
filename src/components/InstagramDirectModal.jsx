/* ============================================================================
   FILE: src/components/InstagramDirectModal.jsx — HỘP NHẮN TIN INSTAGRAM DIRECT
   - Mở từ nút máy bay giấy trên thanh tiêu đề (TopBar) hoặc nút nhắn tin Bạn bè
   - Cột trái: Danh sách hội thoại (Inbox) kèm xem trước tin nhắn gần nhất & chấm xanh hoạt động
   - Cột phải: Khung trò chuyện 2 chiều, hiển thị thẻ bài viết/video được chia sẻ, thả cảm xúc ❤️😂👍
   ============================================================================ */
import { useEffect, useRef, useState } from "react";

const QUICK_REACTIONS = ["❤️", "😂", "👍"];

// Hộp nhắn tin chuẩn Instagram Direct (danh sách hội thoại bên trái + khung chat bên phải, hỗ trợ thẻ bài viết được chia sẻ)
function InstagramDirectModal({
  profile,
  friends,
  showActivityStatus,
  activeFriendId,
  conversations,
  onSelectFriend,
  onClose,
  onSendMessage,
  onReactMessage,
}) {
  const [text, setText] = useState("");
  const [activeMsgId, setActiveMsgId] = useState(null);
  const [mobileShowThread, setMobileShowThread] = useState(
    Boolean(activeFriendId)
  );
  const bottomRef = useRef(null);

  const currentFriend =
    friends.find((f) => f.id === activeFriendId) || friends[0];
  const messages = conversations[currentFriend.id] || [];

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages.length, currentFriend.id]);

  function handleSelectInboxFriend(friendId) {
    onSelectFriend(friendId);
    setActiveMsgId(null);
    setMobileShowThread(true);
  }

  function handleSend(e) {
    e.preventDefault();
    if (!text.trim()) return;
    onSendMessage(currentFriend.id, text.trim());
    setText("");
  }

  function handleSendQuickHeart() {
    onSendMessage(currentFriend.id, "❤️");
  }

  function handlePickReaction(msgId, emoji) {
    onReactMessage(currentFriend.id, msgId, emoji);
    setActiveMsgId(null);
  }

  return (
    <div className="ig-dm-backdrop" onClick={onClose}>
      <div
        className={`ig-dm-modal ${mobileShowThread ? "thread-open" : ""}`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Tin nhắn Instagram Direct"
      >
        {/* Cột trái: Danh sách hội thoại (Inbox) */}
        <aside className="ig-dm-sidebar">
          <div className="ig-dm-sidebar-head">
            <strong>{profile.handle}</strong>
            <button
              type="button"
              className="ig-dm-close-btn mobile-close"
              onClick={onClose}
              title="Đóng Tin nhắn"
            >
              ✕
            </button>
          </div>

          <div className="ig-dm-section-label">Tin nhắn</div>

          <div className="ig-dm-inbox-list">
            {friends.map((friend) => {
              const list = conversations[friend.id] || [];
              const lastMsg = list[list.length - 1];
              const preview = lastMsg
                ? lastMsg.sharedPost
                  ? "✈️ Đã chia sẻ một bài viết"
                  : `${lastMsg.sender === "me" ? "Bạn: " : ""}${lastMsg.text}`
                : friend.status;

              return (
                <button
                  key={friend.id}
                  type="button"
                  className={`ig-dm-inbox-item ${
                    friend.id === currentFriend.id ? "active" : ""
                  }`}
                  onClick={() => handleSelectInboxFriend(friend.id)}
                >
                  <div className="fb-chat-avatar-wrap">
                    <div
                      className="avatar-circle"
                      style={{ background: friend.avatarBg }}
                    >
                      {friend.avatarText}
                    </div>
                    {showActivityStatus && friend.online && (
                      <span className="fb-online-dot" />
                    )}
                  </div>
                  <div className="ig-dm-inbox-meta">
                    <strong>{friend.name}</strong>
                    <span>{preview}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Cột phải: Khung hội thoại chi tiết */}
        <section className="ig-dm-thread">
          <div className="ig-dm-thread-head">
            <div className="ig-dm-thread-user">
              <button
                type="button"
                className="ig-dm-back-btn"
                onClick={() => setMobileShowThread(false)}
                title="Quay lại danh sách"
              >
                ←
              </button>
              <div className="fb-chat-avatar-wrap">
                <div
                  className="avatar-circle avatar-sm"
                  style={{ background: currentFriend.avatarBg }}
                >
                  {currentFriend.avatarText}
                </div>
                {showActivityStatus && currentFriend.online && (
                  <span className="fb-online-dot" />
                )}
              </div>
              <div>
                <strong>{currentFriend.name}</strong>
                <span>
                  {!showActivityStatus
                    ? "Đã tắt trạng thái hoạt động"
                    : currentFriend.online
                    ? "Đang hoạt động"
                    : currentFriend.status}
                </span>
              </div>
            </div>

            <button
              type="button"
              className="ig-dm-close-btn"
              onClick={onClose}
              title="Đóng hộp tin nhắn"
            >
              ✕
            </button>
          </div>

          <div className="ig-dm-messages">
            <div className="fb-chat-intro">
              <div
                className="avatar-circle avatar-lg"
                style={{ background: currentFriend.avatarBg }}
              >
                {currentFriend.avatarText}
              </div>
              <strong>{currentFriend.name}</strong>
              <span>{currentFriend.handle} · MINI SOCIAL</span>
            </div>

            {messages.map((msg) => {
              const isMe = msg.sender === "me";
              const showPicker = activeMsgId === msg.id;

              return (
                <div
                  key={msg.id}
                  className={`fb-msg-row ${isMe ? "from-me" : "from-them"}`}
                >
                  <div className="fb-msg-line">
                    {!isMe && (
                      <div
                        className="avatar-circle avatar-xs"
                        style={{ background: currentFriend.avatarBg }}
                      >
                        {currentFriend.avatarText}
                      </div>
                    )}

                    <div
                      className="fb-msg-bubble"
                      onClick={() =>
                        setActiveMsgId((prev) =>
                          prev === msg.id ? null : msg.id
                        )
                      }
                      title="Nhấp vào tin nhắn để thả cảm xúc"
                    >
                      {/* Thẻ bài viết được chia sẻ bằng nút máy bay giấy */}
                      {msg.sharedPost && (
                        <div className="ig-shared-post-preview">
                          {msg.sharedPost.image && (
                            <img
                              src={msg.sharedPost.image}
                              alt={msg.sharedPost.content}
                            />
                          )}
                          <div className="ig-shared-post-text">
                            <strong>{msg.sharedPost.author}</strong>
                            <p>{msg.sharedPost.content}</p>
                          </div>
                        </div>
                      )}

                      {msg.text && <p>{msg.text}</p>}
                      <span className="fb-msg-time">{msg.time}</span>
                      {msg.reaction && (
                        <span className="fb-msg-react-badge">
                          {msg.reaction}
                        </span>
                      )}
                    </div>
                  </div>

                  {showPicker && (
                    <div className="fb-msg-picker">
                      {QUICK_REACTIONS.map((emoji) => (
                        <button
                          key={emoji}
                          type="button"
                          className={msg.reaction === emoji ? "selected" : ""}
                          onClick={() => handlePickReaction(msg.id, emoji)}
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
            <div ref={bottomRef} />
          </div>

          <form className="ig-dm-input-bar" onSubmit={handleSend}>
            <input
              type="text"
              placeholder={`Nhắn tin cho ${currentFriend.shortName}...`}
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            {text.trim() ? (
              <button type="submit" className="ig-dm-send-text">
                Gửi
              </button>
            ) : (
              <button
                type="button"
                className="ig-dm-heart-btn"
                onClick={handleSendQuickHeart}
                title="Gửi trái tim"
              >
                ❤️
              </button>
            )}
          </form>
        </section>
      </div>
    </div>
  );
}

export default InstagramDirectModal;

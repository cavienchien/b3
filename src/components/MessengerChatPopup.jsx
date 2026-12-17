import { useEffect, useRef, useState } from "react";

const QUICK_REACTIONS = ["❤️", "😂", "👍"];

// Hộp chat nổi ở góc dưới bên phải giống Facebook Messenger (chỉ hiện khi bấm Nhắn tin)
function MessengerChatPopup({
  friend,
  messages,
  isMinimized,
  onToggleMinimize,
  onClose,
  onSendMessage,
  onReactMessage,
}) {
  const [text, setText] = useState("");
  const [activeMsgId, setActiveMsgId] = useState(null);
  const bottomRef = useRef(null);

  // Tự cuộn xuống tin nhắn mới nhất khi mở chat hoặc gửi tin
  useEffect(() => {
    if (!isMinimized && bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages.length, friend.id, isMinimized]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim()) return;
    onSendMessage(friend.id, text.trim());
    setText("");
  }

  function handleSendLike() {
    onSendMessage(friend.id, "👍");
  }

  function handlePickReaction(msgId, emoji) {
    onReactMessage(friend.id, msgId, emoji);
    setActiveMsgId(null);
  }

  return (
    <div
      className={`fb-chat-popup ${isMinimized ? "minimized" : ""}`}
      role="dialog"
      aria-label={`Trò chuyện với ${friend.name}`}
    >
      {/* Thanh tiêu đề hộp chat giống Facebook Messenger */}
      <div
        className="fb-chat-header"
        onClick={() => isMinimized && onToggleMinimize()}
      >
        <div className="fb-chat-user">
          <div className="fb-chat-avatar-wrap">
            <div
              className="avatar-circle avatar-sm"
              style={{ background: friend.avatarBg }}
            >
              {friend.avatarText}
            </div>
            {friend.online && <span className="fb-online-dot" />}
          </div>
          <div className="fb-chat-user-meta">
            <strong>{friend.name}</strong>
            <span>{friend.online ? "Đang hoạt động" : friend.status}</span>
          </div>
        </div>

        <div className="fb-chat-controls">
          <button
            type="button"
            className="fb-chat-ctrl-btn"
            onClick={(e) => {
              e.stopPropagation();
              onToggleMinimize();
            }}
            title={isMinimized ? "Mở rộng khung chat" : "Thu nhỏ khung chat"}
          >
            {isMinimized ? "▢" : "—"}
          </button>
          <button
            type="button"
            className="fb-chat-ctrl-btn close"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            title="Đóng hộp trò chuyện"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Nội dung tin nhắn & ô nhập (ẩn khi bấm thu nhỏ) */}
      {!isMinimized && (
        <>
          <div className="fb-chat-body">
            <div className="fb-chat-intro">
              <div
                className="avatar-circle avatar-lg"
                style={{ background: friend.avatarBg }}
              >
                {friend.avatarText}
              </div>
              <strong>{friend.name}</strong>
              <span>{friend.handle} · Lớp Ứng dụng Web</span>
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
                        style={{ background: friend.avatarBg }}
                      >
                        {friend.avatarText}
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
                      <p>{msg.text}</p>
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

          <form className="fb-chat-footer" onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Aa"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            {text.trim() ? (
              <button
                type="submit"
                className="fb-chat-send-btn"
                title="Gửi tin nhắn"
              >
                ➤
              </button>
            ) : (
              <button
                type="button"
                className="fb-chat-send-btn like"
                onClick={handleSendLike}
                title="Gửi lượt thích nhanh"
              >
                👍
              </button>
            )}
          </form>
        </>
      )}
    </div>
  );
}

export default MessengerChatPopup;

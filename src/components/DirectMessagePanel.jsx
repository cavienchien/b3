import { useState } from "react";

const QUICK_REACTIONS = ["❤️", "😂", "👍"];

function DirectMessagePanel({
  friends,
  activeFriendId,
  conversations,
  onSelectFriend,
  onSendMessage,
  onReactMessage,
  onClose,
}) {
  const [text, setText] = useState("");
  const [activeMsgId, setActiveMsgId] = useState(null);

  const currentFriend =
    friends.find((f) => f.id === activeFriendId) || friends[0];
  const messages = conversations[currentFriend.id] || [];

  function handleSend(e) {
    e.preventDefault();
    if (!text.trim()) return;
    onSendMessage(currentFriend.id, text.trim());
    setText("");
  }

  function handlePickReaction(msgId, emoji) {
    onReactMessage(currentFriend.id, msgId, emoji);
    setActiveMsgId(null);
  }

  return (
    <aside className="dm-panel panel-card">
      <div className="dm-header">
        <div className="dm-header-top">
          <h3 className="section-title">Tin nhắn trực tiếp</h3>
          <button
            type="button"
            className="btn-mini dm-close-btn"
            onClick={onClose}
            title="Đóng khung tin nhắn"
          >
            ✕ Đóng
          </button>
        </div>
        <span className="dm-hint">Nhấp vào tin nhắn để thả cảm xúc</span>
      </div>

      {/* 1. Thanh chọn nhanh bạn bè trong lớp */}
      <div className="dm-friends-tabs">
        {friends.map((friend) => (
          <button
            key={friend.id}
            type="button"
            className={`dm-friend-tab ${
              friend.id === currentFriend.id ? "active" : ""
            }`}
            onClick={() => {
              onSelectFriend(friend.id);
              setActiveMsgId(null);
            }}
          >
            <div
              className="avatar-circle avatar-sm"
              style={{ background: friend.avatarBg }}
            >
              {friend.avatarText}
            </div>
            <span>{friend.shortName}</span>
          </button>
        ))}
      </div>

      {/* Thông tin người đang trò chuyện */}
      <div className="dm-current-user">
        <div
          className="avatar-circle"
          style={{ background: currentFriend.avatarBg }}
        >
          {currentFriend.avatarText}
        </div>
        <div>
          <strong>{currentFriend.name}</strong>
          <p>{currentFriend.status}</p>
        </div>
      </div>

      {/* 2. Khung hiển thị tin nhắn bong bóng 2 chiều */}
      <div className="dm-messages-box">
        {messages.map((msg) => {
          const isMe = msg.sender === "me";
          const showPicker = activeMsgId === msg.id;

          return (
            <div
              key={msg.id}
              className={`dm-row ${isMe ? "from-me" : "from-them"}`}
            >
              <div
                className="dm-bubble"
                onClick={() =>
                  setActiveMsgId((prev) => (prev === msg.id ? null : msg.id))
                }
                title="Nhấp để thả cảm xúc"
              >
                {/* Nếu là thẻ bài viết được chia sẻ từ Bảng tin */}
                {msg.sharedPost && (
                  <div className="shared-post-card">
                    <span className="shared-tag">
                      📌 Bài viết của {msg.sharedPost.author}
                    </span>
                    <p>{msg.sharedPost.content}</p>
                  </div>
                )}

                {msg.text && <p className="dm-text">{msg.text}</p>}
                <span className="dm-time">{msg.time}</span>

                {msg.reaction && (
                  <span className="dm-reaction-badge">{msg.reaction}</span>
                )}
              </div>

              {/* 3. Thanh thả cảm xúc nhanh khi nhấp vào tin nhắn */}
              {showPicker && (
                <div className="reaction-picker">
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
      </div>

      {/* Ô nhập tin nhắn mới */}
      <form className="dm-input-form" onSubmit={handleSend}>
        <input
          type="text"
          placeholder={`Nhắn cho ${currentFriend.shortName}...`}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit" className="btn-primary">
          Gửi
        </button>
      </form>
    </aside>
  );
}

export default DirectMessagePanel;

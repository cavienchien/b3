import { useState } from "react";

// Cột tiện ích bên phải (thay thế khung nhắn tin, luôn cố định giúp giao diện không bị nhảy)
function ExplorePanel({
  friends,
  posts,
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  selectedAuthorId,
  onSelectAuthor,
  notes,
  onAddNote,
  onToggleNote,
  onDeleteNote,
}) {
  const [noteInput, setNoteInput] = useState("");

  const totalReactions = posts.reduce((sum, p) => sum + p.likes, 0);
  const totalComments = posts.reduce(
    (sum, p) =>
      sum +
      p.comments.reduce(
        (cSum, c) => cSum + 1 + (c.replies ? c.replies.length : 0),
        0
      ),
    0
  );

  function handleNoteSubmit(e) {
    e.preventDefault();
    if (!noteInput.trim()) return;
    onAddNote(noteInput.trim());
    setNoteInput("");
  }

  return (
    <aside className="explore-panel">
      {/* 1. Tìm kiếm & Lọc nhanh bài viết */}
      <div className="panel-card explore-card">
        <h3 className="sub-heading">🔎 Tìm kiếm & Lọc bài</h3>
        <input
          type="text"
          placeholder="Tìm theo tên bạn hoặc nội dung..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
        />

        <div className="sort-pills">
          <button
            type="button"
            className={`sort-pill ${sortBy === "newest" ? "active" : ""}`}
            onClick={() => onSortChange("newest")}
          >
            Mới nhất
          </button>
          <button
            type="button"
            className={`sort-pill ${sortBy === "popular" ? "active" : ""}`}
            onClick={() => onSortChange("popular")}
          >
            Nhiều cảm xúc
          </button>
          <button
            type="button"
            className={`sort-pill ${sortBy === "photos" ? "active" : ""}`}
            onClick={() => onSortChange("photos")}
          >
            Có ảnh
          </button>
        </div>
      </div>

      {/* 2. Thống kê nhanh & Lọc theo thành viên lớp */}
      <div className="panel-card explore-card">
        <h3 className="sub-heading">👥 Thành viên lớp học</h3>

        <div className="mini-stats-row">
          <div className="mini-stat-box">
            <strong>{posts.length}</strong>
            <span>Bài viết</span>
          </div>
          <div className="mini-stat-box">
            <strong>{totalReactions}</strong>
            <span>Cảm xúc</span>
          </div>
          <div className="mini-stat-box">
            <strong>{totalComments}</strong>
            <span>Bình luận</span>
          </div>
        </div>

        <div className="classmates-list">
          {friends.map((friend) => {
            const isSelected = selectedAuthorId === friend.id;
            return (
              <button
                key={friend.id}
                type="button"
                className={`classmate-item ${isSelected ? "active" : ""}`}
                onClick={() => onSelectAuthor(isSelected ? "" : friend.id)}
                title="Bấm để lọc bài viết của bạn này"
              >
                <div
                  className="avatar-circle avatar-sm"
                  style={{ background: friend.avatarBg }}
                >
                  {friend.avatarText}
                </div>
                <div className="classmate-info">
                  <strong>{friend.name}</strong>
                  <span>{friend.status}</span>
                </div>
                {isSelected && <span className="filter-tag">Đang lọc</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Ghi chú học tập cá nhân (lưu localStorage) */}
      <div className="panel-card explore-card">
        <h3 className="sub-heading">📝 Ghi chú nhanh</h3>
        <form className="note-add-form" onSubmit={handleNoteSubmit}>
          <input
            type="text"
            placeholder="Thêm việc cần nhớ..."
            value={noteInput}
            onChange={(e) => setNoteInput(e.target.value)}
          />
          <button type="submit" className="btn-mini">
            +
          </button>
        </form>

        <ul className="notes-list">
          {notes.map((note) => (
            <li key={note.id} className={`note-item ${note.done ? "done" : ""}`}>
              <label>
                <input
                  type="checkbox"
                  checked={note.done}
                  onChange={() => onToggleNote(note.id)}
                />
                <span>{note.text}</span>
              </label>
              <button
                type="button"
                className="note-del-btn"
                onClick={() => onDeleteNote(note.id)}
                title="Xóa ghi chú"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}

export default ExplorePanel;

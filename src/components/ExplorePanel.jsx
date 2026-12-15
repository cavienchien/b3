// Cột tiện ích bên phải giữ cố định bố cục 3 cột đồng đều (chỉ trưng bày giao diện, không cho thao tác ngoài Buổi 5)

function ExplorePanel({ friends, posts, notes }) {
  const totalLikes = posts.reduce((sum, p) => sum + p.likes, 0);
  const totalComments = posts.reduce(
    (sum, p) =>
      sum +
      p.comments.reduce(
        (cSum, c) => cSum + 1 + (c.replies ? c.replies.length : 0),
        0
      ),
    0
  );

  return (
    <aside className="explore-panel">
      {/* 1. Khung tìm kiếm & lọc (chỉ trưng bày giao diện) */}
      <div className="panel-card explore-card">
        <h3 className="sub-heading">🔎 Tìm kiếm & Lọc bài</h3>
        <input
          type="text"
          placeholder="Tìm theo tên hoặc nội dung..."
          disabled
          className="ui-locked"
        />

        <div className="sort-pills">
          <button type="button" className="sort-pill active ui-locked" disabled>
            Mới nhất
          </button>
          <button type="button" className="sort-pill ui-locked" disabled>
            Nhiều thích
          </button>
          <button type="button" className="sort-pill ui-locked" disabled>
            Có ảnh
          </button>
        </div>
      </div>

      {/* 2. Thống kê thật từ State + Danh sách thành viên lớp */}
      <div className="panel-card explore-card">
        <h3 className="sub-heading">👥 Thành viên lớp học</h3>

        <div className="mini-stats-row">
          <div className="mini-stat-box">
            <strong>{posts.length}</strong>
            <span>Bài viết</span>
          </div>
          <div className="mini-stat-box">
            <strong>{totalLikes}</strong>
            <span>Lượt thích</span>
          </div>
          <div className="mini-stat-box">
            <strong>{totalComments}</strong>
            <span>Bình luận</span>
          </div>
        </div>

        <div className="classmates-list">
          {friends.map((friend) => (
            <div key={friend.id} className="classmate-item ui-locked-row">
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
            </div>
          ))}
        </div>
      </div>

      {/* 3. Ghi chú học tập trưng bày */}
      <div className="panel-card explore-card">
        <h3 className="sub-heading">📝 Ghi chú nhanh</h3>
        <div className="note-add-form">
          <input
            type="text"
            placeholder="Thêm việc cần nhớ..."
            disabled
            className="ui-locked"
          />
          <button type="button" className="btn-mini ui-locked" disabled>
            +
          </button>
        </div>

        <ul className="notes-list">
          {notes.map((note) => (
            <li key={note.id} className={`note-item ${note.done ? "done" : ""}`}>
              <label className="ui-locked">
                <input type="checkbox" checked={note.done} disabled readOnly />
                <span>{note.text}</span>
              </label>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}

export default ExplorePanel;

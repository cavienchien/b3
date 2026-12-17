// Cột tiện ích bên phải: Tìm kiếm & lọc bài viết + Danh sách thành viên lớp (bấm tên để lọc bài, bấm Nhắn để mở hộp chat Facebook)

function ExplorePanel({
  friends,
  posts,
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  selectedAuthorId,
  onSelectAuthor,
  activeChatFriendId,
  onOpenChat,
}) {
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
      {/* 1. Tìm kiếm & Sắp xếp bài viết */}
      <div className="panel-card explore-card">
        <h3 className="sub-heading">🔎 Tìm kiếm & Lọc bài</h3>
        <input
          type="text"
          placeholder="Tìm theo tên hoặc nội dung..."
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
            Nhiều thích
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

      {/* 2. Thống kê thật từ State + Thành viên lớp (lọc bài & mở hộp chat Facebook) */}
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
          {friends.map((friend) => {
            const isFiltered = selectedAuthorId === friend.id;
            const isChatting = activeChatFriendId === friend.id;

            return (
              <div
                key={friend.id}
                className={`classmate-item ${
                  isFiltered || isChatting ? "active" : ""
                }`}
              >
                <div
                  className="classmate-click-area"
                  onClick={() => onSelectAuthor(isFiltered ? "" : friend.id)}
                  title="Bấm vào tên để lọc bài viết của bạn này"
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
                    <span>{isFiltered ? "Đang lọc bài viết" : friend.status}</span>
                  </div>
                </div>

                <button
                  type="button"
                  className="btn-mini classmate-msg-btn"
                  onClick={() => onOpenChat(friend.id)}
                  title={`Nhắn tin với ${friend.name}`}
                >
                  💬 Nhắn
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
}

export default ExplorePanel;

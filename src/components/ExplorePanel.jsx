// Mục Tìm kiếm & Khám phá kiểu Instagram (kính lúp ở thanh đáy): tìm kiếm tức thì, lọc, danh sách lớp & lưới ảnh khám phá

function ExplorePanel({
  friends,
  posts,
  filteredPosts,
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  selectedAuthorId,
  onSelectAuthor,
  onClearFilter,
  activeChatFriendId,
  onOpenChat,
  onViewPostInHome,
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

  const hasFilter = Boolean(
    searchQuery.trim() || selectedAuthorId || sortBy !== "newest"
  );

  return (
    <section className="explore-tab-section">
      {/* 1. Ô tìm kiếm kiểu Instagram + Bộ lọc */}
      <div className="panel-card explore-card">
        <div className="search-header-row">
          <h2 className="section-title">🔍 Tìm kiếm & Khám phá</h2>
          {hasFilter && (
            <button type="button" className="btn-mini" onClick={onClearFilter}>
              ✕ Xóa lọc
            </button>
          )}
        </div>

        <input
          type="text"
          placeholder="Tìm theo tên bạn bè hoặc nội dung bài viết..."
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
            Nhiều thích nhất
          </button>
          <button
            type="button"
            className={`sort-pill ${sortBy === "photos" ? "active" : ""}`}
            onClick={() => onSortChange("photos")}
          >
            Chỉ bài có ảnh
          </button>
        </div>
      </div>

      {/* 2. Thống kê nhanh & Thành viên lớp học */}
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
                    <span>
                      {isFiltered ? "Đang lọc bài viết" : friend.status}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  className="btn-mini classmate-msg-btn"
                  onClick={() => onOpenChat(friend.id)}
                  title={`Nhắn tin với ${friend.name}`}
                >
                  💬 Nhắn tin
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Lưới khám phá bài viết kiểu Instagram Explore */}
      <div className="panel-card explore-card">
        <div className="search-header-row">
          <h3 className="sub-heading">
            ✨ Kết quả khám phá ({filteredPosts.length} bài viết)
          </h3>
        </div>

        {filteredPosts.length === 0 ? (
          <p className="empty-saved-text">
            Không tìm thấy bài viết nào khớp với từ khóa của bạn.
          </p>
        ) : (
          <div className="ig-explore-grid">
            {filteredPosts.map((post) => (
              <button
                key={post.id}
                type="button"
                className="ig-explore-tile"
                onClick={() => onViewPostInHome(post.authorId || "")}
                title={`${post.author}: ${post.content}`}
              >
                {post.image ? (
                  <img src={post.image} alt={post.content} />
                ) : (
                  <div className="ig-explore-text-tile">
                    <strong>{post.author}</strong>
                    <p>{post.content}</p>
                  </div>
                )}
                <div className="ig-explore-tile-overlay">
                  <span>❤️ {post.likes}</span>
                  <span>💬 {post.comments.length}</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default ExplorePanel;

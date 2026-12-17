/* ============================================================================
   FILE: src/components/TimKiemKhamPha.jsx — MỤC TÌM KIẾM & KHÁM PHÁ (KÍNH LÚP)
   Gồm 3 khối chính:
   - [KHỐI 1] Ô tìm kiếm + Lọc + Lịch sử tìm kiếm gần đây (localStorage) + Đề xuất Đang hot kiểu TikTok
   - [KHỐI 2] Tài khoản gợi ý với nút Follow / Follow lại / Đang follow / 🤝 Bạn bè kiểu TikTok
   - [KHỐI 3] Lưới khám phá bài viết chuẩn Instagram Explore
   ============================================================================ */

const HOT_SEARCHES = [
  { query: "#React", label: "React + Vite học lập trình web", hot: true },
  { query: "#Sunset", label: "Hoàng hôn sân thượng AI Reel", hot: true },
  { query: "#VoiceNote", label: "Đăng Voice chuẩn Threads", hot: true },
  { query: "#StudySetup", label: "Góc học tập pastel cực xinh", hot: false },
  { query: "#TraSua", label: "Trà sữa trân châu đường đen", hot: false },
  { query: "#LoFi", label: "Playlist Lo-fi cày deadline", hot: false },
];

function ExplorePanel({
  friends,
  followingIds,
  showActivityStatus,
  posts,
  filteredPosts,
  searchQuery,
  recentSearches,
  onSearchChange,
  onCommitSearch,
  onRemoveSearchHistory,
  onClearSearchHistory,
  sortBy,
  onSortChange,
  selectedAuthorId,
  onSelectAuthor,
  onClearFilter,
  onToggleFollow,
  onViewPostInHome,
}) {
  const hasFilter = Boolean(
    searchQuery.trim() || selectedAuthorId || sortBy !== "newest"
  );

  function getFollowLabel(user) {
    const iFollow = followingIds.includes(user.id);
    if (iFollow && user.followsMe) return "🤝 Bạn bè";
    if (iFollow) return "✓ Đang follow";
    if (user.followsMe) return "Follow lại";
    return "+ Follow";
  }

  function handleSearchSubmit(e) {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    onCommitSearch(searchQuery.trim());
  }

  function handlePickSuggestion(term) {
    onSearchChange(term);
    onCommitSearch(term);
  }

  return (
    <section className="explore-tab-section">
      {/* 1. Thanh tìm kiếm + Lịch sử tìm kiếm cũ + Đề xuất đang hot giống TikTok */}
      <div className="panel-card explore-card">
        <form className="search-input-form" onSubmit={handleSearchSubmit}>
          <input
            type="text"
            placeholder="Tìm kiếm bài viết, người dùng hoặc #hashtag..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          <button type="submit" className="btn-primary">
            Tìm
          </button>
          {hasFilter && (
            <button type="button" className="btn-ghost" onClick={onClearFilter}>
              ✕
            </button>
          )}
        </form>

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
            Nhiều tương tác
          </button>
          <button
            type="button"
            className={`sort-pill ${sortBy === "photos" ? "active" : ""}`}
            onClick={() => onSortChange("photos")}
          >
            Có ảnh / Video
          </button>
        </div>

        {/* Lịch sử tìm kiếm cũ (lưu trong localStorage) */}
        {recentSearches.length > 0 && (
          <div className="search-history-block">
            <div className="search-sub-head">
              <span>🕒 Tìm kiếm gần đây</span>
              <button
                type="button"
                className="btn-link"
                onClick={onClearSearchHistory}
              >
                Xóa tất cả
              </button>
            </div>
            <div className="history-chips-row">
              {recentSearches.map((term) => (
                <div key={term} className="history-chip">
                  <button
                    type="button"
                    className="history-chip-text"
                    onClick={() => handlePickSuggestion(term)}
                  >
                    🕒 {term}
                  </button>
                  <button
                    type="button"
                    className="history-chip-del"
                    onClick={() => onRemoveSearchHistory(term)}
                    title="Xóa khỏi lịch sử"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Đề xuất tìm kiếm đang hot giống TikTok */}
        <div className="tiktok-hot-block">
          <div className="search-sub-head">
            <span>🔥 Bạn có thể thích (Đang hot)</span>
          </div>
          <div className="tiktok-hot-grid">
            {HOT_SEARCHES.map((item) => (
              <button
                key={item.query}
                type="button"
                className={`tiktok-hot-item ${
                  searchQuery.toLowerCase() === item.query.toLowerCase()
                    ? "active"
                    : ""
                }`}
                onClick={() => handlePickSuggestion(item.query)}
              >
                <span className={`hot-dot ${item.hot ? "fire" : ""}`}>
                  {item.hot ? "🔥" : "•"}
                </span>
                <span className="hot-label">{item.label}</span>
                {item.hot && <span className="hot-badge">HOT</span>}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Gợi ý tài khoản (hệ thống Follow / Follow lại / Bạn bè giống TikTok) */}
      <div className="panel-card explore-card">
        <h3 className="sub-heading">✨ Tài khoản gợi ý (Follow & Bạn bè)</h3>

        <div className="classmates-list">
          {friends.map((user) => {
            const isFiltered = selectedAuthorId === user.id;
            const iFollow = followingIds.includes(user.id);

            return (
              <div
                key={user.id}
                className={`classmate-item ${isFiltered ? "active" : ""}`}
              >
                <div
                  className="classmate-click-area"
                  onClick={() => onSelectAuthor(isFiltered ? "" : user.id)}
                  title="Bấm vào tên để lọc bài viết của người này"
                >
                  <div className="fb-chat-avatar-wrap">
                    <div
                      className="avatar-circle avatar-sm"
                      style={{ background: user.avatarBg }}
                    >
                      {user.avatarText}
                    </div>
                    {showActivityStatus && user.online && (
                      <span className="fb-online-dot" />
                    )}
                  </div>
                  <div className="classmate-info">
                    <strong>{user.name}</strong>
                    <span>
                      {isFiltered ? "Đang lọc bài viết" : user.handle}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  className={`btn-mini ${iFollow ? "" : "follow-accent-btn"}`}
                  onClick={() => onToggleFollow(user.id)}
                >
                  {getFollowLabel(user)}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Lưới khám phá kiểu Instagram Explore */}
      <div className="panel-card explore-card">
        <div className="search-header-row">
          <h3 className="sub-heading">
            🖼️ Khám phá ({filteredPosts.length} bài viết)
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
                    <p>
                      {post.voiceNote ? "🎙️ " : ""}
                      {post.content}
                    </p>
                  </div>
                )}
                {post.mediaType === "ai-video" && (
                  <span className="tile-video-badge">▶</span>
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

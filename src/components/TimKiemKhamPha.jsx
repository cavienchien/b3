/* ============================================================================
   FILE: src/components/TimKiemKhamPha.jsx — MỤC TÌM KIẾM & KHÁM PHÁ (KÍNH LÚP)
   - Khi CHƯA nhập từ khóa: Hiện Tìm kiếm gần đây, Đề xuất Đang hot kiểu TikTok, Tài khoản gợi ý & Lưới khám phá
   - Khi ĐÃ nhập từ khóa / bấm Tìm: Hiện KẾT QUẢ TÌM KIẾM (Tài khoản khớp + Bài viết khớp) ngay dưới ô tìm kiếm
   ============================================================================ */

const HOT_SEARCHES = [
  { query: "#React", label: "React + Vite học lập trình web", hot: true },
  { query: "#Sunset", label: "Hoàng hôn sân thượng AI Reel", hot: true },
  { query: "#VoiceNote", label: "Đăng Voice chuẩn Threads", hot: true },
  { query: "#StudySetup", label: "Góc học tập pastel cực xinh", hot: false },
  { query: "#TraSua", label: "Trà sữa trân châu đường đen", hot: false },
  { query: "#LoFi", label: "Playlist Lo-fi cày deadline", hot: false },
];

function TimKiemKhamPha({
  friends,
  followingIds,
  showActivityStatus,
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
  const queryClean = searchQuery.trim().toLowerCase();
  const isSearching = Boolean(queryClean || selectedAuthorId);
  const hasAnyFilter = Boolean(isSearching || sortBy !== "newest");

  // Lọc tài khoản khớp với từ khóa tìm kiếm (tên, @handle, trạng thái)
  const matchedUsers = isSearching
    ? friends.filter((user) => {
        if (selectedAuthorId && user.id !== selectedAuthorId) return false;
        if (!queryClean) return true;
        return (
          user.name.toLowerCase().includes(queryClean) ||
          user.handle.toLowerCase().includes(queryClean) ||
          user.status.toLowerCase().includes(queryClean)
        );
      })
    : friends;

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
      {/* [KHỐI 1] Thanh tìm kiếm + Lọc */}
      <div className="panel-card explore-card">
        <form className="search-input-form" onSubmit={handleSearchSubmit}>
          <input
            type="text"
            placeholder="Tìm theo tên người dùng, nội dung hoặc #hashtag..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          <button type="submit" className="btn-primary">
            Tìm
          </button>
          {hasAnyFilter && (
            <button
              type="button"
              className="btn-ghost"
              onClick={onClearFilter}
              title="Xóa tìm kiếm"
            >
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

        {/* Chỉ hiện Lịch sử tìm kiếm & Đang hot khi CHƯA nhập từ khóa */}
        {!isSearching && (
          <>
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

            <div className="tiktok-hot-block">
              <div className="search-sub-head">
                <span>🔥 Bạn có thể thích (Đang hot)</span>
              </div>
              <div className="tiktok-hot-grid">
                {HOT_SEARCHES.map((item) => (
                  <button
                    key={item.query}
                    type="button"
                    className="tiktok-hot-item"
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
          </>
        )}
      </div>

      {/* [KHI ĐANG TÌM KIẾM] Hiện kết quả TÀI KHOẢN KHỚP & BÀI VIẾT KHỚP ngay trên cùng */}
      {isSearching ? (
        <>
          {matchedUsers.length > 0 && (
            <div className="panel-card explore-card">
              <h3 className="sub-heading">
                👤 Tài khoản khớp ({matchedUsers.length})
              </h3>
              <div className="classmates-list">
                {matchedUsers.map((user) => {
                  const iFollow = followingIds.includes(user.id);
                  return (
                    <div key={user.id} className="classmate-item active">
                      <div
                        className="classmate-click-area"
                        onClick={() => onViewPostInHome(user.id)}
                        title="Xem tất cả bài viết của người này trên Trang chủ"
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
                            {user.handle} · {user.status}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        className={`btn-mini ${
                          iFollow ? "" : "follow-accent-btn"
                        }`}
                        onClick={() => onToggleFollow(user.id)}
                      >
                        {getFollowLabel(user)}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="panel-card explore-card">
            <div className="search-header-row">
              <h3 className="sub-heading">
                📝 Kết quả bài viết ({filteredPosts.length})
              </h3>
            </div>

            {filteredPosts.length === 0 ? (
              <p className="empty-saved-text">
                Không tìm thấy bài viết nào khớp với "{searchQuery}". Thử từ
                khóa khác hoặc bấm nút ✕ để quay lại nhé!
              </p>
            ) : (
              <div className="search-results-list">
                {filteredPosts.map((post) => (
                  <div key={post.id} className="saved-post-item">
                    {post.image && (
                      <img
                        src={post.image}
                        alt={post.content}
                        className="saved-post-thumb"
                      />
                    )}
                    <div className="saved-post-info">
                      <strong>
                        {post.author} <span>· {post.time}</span>
                      </strong>
                      <p>
                        {post.voiceNote ? "🎙️ " : ""}
                        {post.content}
                      </p>
                      {post.hashtags && post.hashtags.length > 0 && (
                        <small className="search-result-tags">
                          {post.hashtags.join(" ")}
                        </small>
                      )}
                    </div>
                    <button
                      type="button"
                      className="btn-mini"
                      onClick={() => onViewPostInHome(post.authorId || "")}
                    >
                      Xem bài →
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      ) : (
        /* [KHI CHƯA TÌM KIẾM] Hiện Tài khoản gợi ý & Lưới khám phá Instagram */
        <>
          <div className="panel-card explore-card">
            <h3 className="sub-heading">✨ Tài khoản gợi ý (Follow & Bạn bè)</h3>

            <div className="classmates-list">
              {friends.map((user) => {
                const iFollow = followingIds.includes(user.id);
                return (
                  <div key={user.id} className="classmate-item">
                    <div
                      className="classmate-click-area"
                      onClick={() => onSelectAuthor(user.id)}
                      title="Bấm vào tên để xem bài viết của người này"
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
                        <span>{user.handle}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      className={`btn-mini ${
                        iFollow ? "" : "follow-accent-btn"
                      }`}
                      onClick={() => onToggleFollow(user.id)}
                    >
                      {getFollowLabel(user)}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="panel-card explore-card">
            <div className="search-header-row">
              <h3 className="sub-heading">
                🖼️ Khám phá ({filteredPosts.length} bài viết)
              </h3>
            </div>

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
          </div>
        </>
      )}
    </section>
  );
}

export default TimKiemKhamPha;

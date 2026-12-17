/* ============================================================================
   FILE: src/components/ThanhDieuHuongDay.jsx — THANH ĐIỀU HƯỚNG 5 ICON Ở ĐÁY MÀN HÌNH
   Gồm 5 mục chuẩn Instagram:
   1. home     — Trang chủ (icon ngôi nhà)
   2. search   — Tìm kiếm (icon kính lúp)
   3. reels    — Video ngắn (icon cuộn phim Reels)
   4. activity — Thông báo hoạt động (icon trái tim + số chưa đọc)
   5. profile  — Trang cá nhân (icon người cá nhân)
   ============================================================================ */

function BottomNav({ activeTab, onChangeTab, unreadCount }) {
  const items = [
    {
      id: "home",
      label: "Trang chủ",
      icon: (active) => (
        <svg viewBox="0 0 24 24" width="24" height="24" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 10.5L12 3l9 7.5" />
          <path d="M5 9.5V20a1 1 0 0 0 1 1h4.5v-6h3v6H18a1 1 0 0 0 1-1V9.5" />
        </svg>
      ),
    },
    {
      id: "search",
      label: "Tìm kiếm",
      icon: (active) => (
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth={active ? "2.8" : "2"} strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="7" />
          <line x1="20" y1="20" x2="16.2" y2="16.2" />
        </svg>
      ),
    },
    {
      id: "reels",
      label: "Video ngắn",
      icon: (active) => (
        <svg viewBox="0 0 24 24" width="24" height="24" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="4" />
          <line x1="3" y1="8.5" x2="21" y2="8.5" stroke={active ? "#ffffff" : "currentColor"} />
          <line x1="8.5" y1="3" x2="11" y2="8.5" stroke={active ? "#ffffff" : "currentColor"} />
          <line x1="14.5" y1="3" x2="17" y2="8.5" stroke={active ? "#ffffff" : "currentColor"} />
          <polygon points="10,11.5 16,15 10,18.5" fill={active ? "#ffffff" : "currentColor"} stroke="none" />
        </svg>
      ),
    },
    {
      id: "activity",
      label: "Thông báo",
      badge: unreadCount,
      icon: (active) => (
        <svg viewBox="0 0 24 24" width="24" height="24" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 20.5s-7.5-4.8-9.2-9.2C1.6 8.2 3.7 5 7 5c1.9 0 3.6 1 5 2.7C13.4 6 15.1 5 17 5c3.3 0 5.4 3.2 4.2 6.3-1.7 4.4-9.2 9.2-9.2 9.2z" />
        </svg>
      ),
    },
    {
      id: "profile",
      label: "Cá nhân",
      icon: (active) => (
        <svg viewBox="0 0 24 24" width="24" height="24" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9.5" fill="none" strokeWidth={active ? "2.4" : "1.8"} />
          <circle cx="12" cy="9.5" r="3" />
          <path d="M6.8 18.4c1.3-2.2 3.1-3.4 5.2-3.4s3.9 1.2 5.2 3.4" fill="none" />
        </svg>
      ),
    },
  ];

  return (
    <nav className="ig-bottom-nav" aria-label="Điều hướng chính MINI SOCIAL">
      <div className="ig-bottom-nav-inner">
        {items.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`ig-nav-item ${isActive ? "active" : ""}`}
              onClick={() => onChangeTab(item.id)}
              title={item.label}
              aria-current={isActive ? "page" : undefined}
            >
              <span className="ig-nav-icon-wrap">
                {item.icon(isActive)}
                {item.badge > 0 && (
                  <span className="ig-nav-dot">
                    {item.badge > 9 ? "9+" : item.badge}
                  </span>
                )}
              </span>
              <span className="ig-nav-text">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export default BottomNav;

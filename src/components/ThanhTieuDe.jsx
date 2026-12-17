/* ============================================================================
   FILE: src/components/ThanhTieuDe.jsx — THANH TIÊU ĐỀ PHÍA TRÊN CỦA MINI SOCIAL
   - Bên trái: Logo MINI SOCIAL + tên sinh viên Châu Ngọc Minh Thư · 501250493
   - Bên phải: Nút máy bay giấy mở hộp tin nhắn Instagram Direct
   ============================================================================ */

function TopBar({ onOpenDirect, onGoHome }) {
  return (
    <header className="ig-top-bar">
      <div className="ig-top-bar-inner">
        <button
          type="button"
          className="ig-brand-btn"
          onClick={onGoHome}
          title="Về Trang chủ MINI SOCIAL"
        >
          <span className="ig-brand-mark">✦</span>
          <span className="ig-brand-stack">
            <strong className="ig-brand-name">MINI SOCIAL</strong>
            <small className="ig-brand-student">
              Châu Ngọc Minh Thư · 501250493
            </small>
          </span>
        </button>

        <div className="ig-top-actions">
          {/* Nút Tin nhắn Direct chuẩn Instagram (biểu tượng máy bay giấy / hội thoại) */}
          <button
            type="button"
            className="ig-top-icon-btn"
            onClick={onOpenDirect}
            title="Tin nhắn trực tiếp"
            aria-label="Mở Tin nhắn trực tiếp"
          >
            <svg
              viewBox="0 0 24 24"
              width="22"
              height="22"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}

export default TopBar;

/* ============================================================================
   FILE: src/components/PostComposerModal.jsx — TRANG ĐĂNG & CHỈNH SỬA BÀI VIẾT
   Tính năng gồm:
   - Đăng bài mới hoặc chỉnh sửa bài viết đã đăng (y chang Instagram)
   - Chọn ảnh / video từ thiết bị + 5 bộ lọc màu ảnh
   - Nút ghi âm Voice chuẩn Threads (ghi thật qua micro hoặc ghi mẫu mô phỏng)
   - Gắn #hashtag (nhập tay, chọn gợi ý hoặc tự nhận diện #tag trong nội dung)
   ============================================================================ */
import { useEffect, useRef, useState } from "react";

const SUGGESTED_HASHTAGS = [
  "#React",
  "#MiniSocial",
  "#LapTrinhWeb",
  "#CafeHocBai",
  "#StudyVlog",
  "#VoiceNote",
  "#ChillVibes",
];

const PHOTO_FILTERS = [
  { id: "none", label: "Gốc", css: "none" },
  { id: "warm", label: "Ấm áp", css: "sepia(0.25) saturate(1.25) contrast(1.05)" },
  { id: "pastel", label: "Pastel", css: "brightness(1.08) saturate(0.92) contrast(0.95)" },
  { id: "bw", label: "Đen trắng", css: "grayscale(1) contrast(1.12)" },
  { id: "vivid", label: "Rực rỡ", css: "saturate(1.45) contrast(1.08)" },
];

// Trang / Modal đăng bài & chỉnh sửa bài viết chuẩn Instagram + ghi âm Voice chuẩn Threads + gắn #hashtag
function PostComposerModal({ profile, editingPost, onClose, onSavePost }) {
  const [content, setContent] = useState(editingPost?.content || "");
  const [hashtags, setHashtags] = useState(editingPost?.hashtags || []);
  const [tagInput, setTagInput] = useState("");
  const [mediaUrl, setMediaUrl] = useState(
    editingPost?.videoUrl || editingPost?.image || ""
  );
  const [mediaKind, setMediaKind] = useState(
    editingPost?.videoUrl ? "video" : editingPost?.image ? "image" : ""
  );
  const [photoFilter, setPhotoFilter] = useState(
    editingPost?.photoFilter || "none"
  );

  // State ghi âm Voice chuẩn Threads
  const [voiceNote, setVoiceNote] = useState(editingPost?.voiceNote || null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSec, setRecordSec] = useState(0);
  const [recordHint, setRecordHint] = useState("");
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);

  useEffect(() => {
    if (!isRecording) return;
    const timer = setInterval(() => {
      setRecordSec((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [isRecording]);

  function formatDuration(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  }

  // Chọn ảnh hoặc video từ thiết bị
  function handlePickMedia(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const isVideo = file.type.startsWith("video/");
    const reader = new FileReader();
    reader.onload = () => {
      setMediaUrl(reader.result);
      setMediaKind(isVideo ? "video" : "image");
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  // Thêm #hashtag từ ô nhập hoặc gợi ý
  function handleAddTag(rawTag) {
    const cleaned = rawTag.trim().replace(/\s+/g, "");
    if (!cleaned) return;
    const formatted = cleaned.startsWith("#") ? cleaned : `#${cleaned}`;
    if (!hashtags.includes(formatted)) {
      setHashtags((prev) => [...prev, formatted]);
    }
    setTagInput("");
  }

  function handleRemoveTag(tag) {
    setHashtags((prev) => prev.filter((t) => t !== tag));
  }

  // Bắt đầu ghi âm giọng nói kiểu Threads (có dự phòng ghi âm mẫu nếu thiết bị không có micro)
  async function handleStartRecording() {
    setRecordHint("");
    setRecordSec(0);
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const recorder = new MediaRecorder(stream);
        chunksRef.current = [];
        recorder.ondataavailable = (ev) => {
          if (ev.data.size > 0) chunksRef.current.push(ev.data);
        };
        recorder.onstop = () => {
          stream.getTracks().forEach((t) => t.stop());
          const blob = new Blob(chunksRef.current, { type: "audio/webm" });
          const reader = new FileReader();
          reader.onload = () => {
            setVoiceNote({
              duration: formatDuration(Math.max(1, recordSec)),
              label: "Ghi âm giọng nói",
              audioUrl: reader.result,
            });
          };
          reader.readAsDataURL(blob);
        };
        recorderRef.current = recorder;
        recorder.start();
        setIsRecording(true);
        return;
      } catch {
        setRecordHint(
          "Không tìm thấy micro — đang dùng chế độ mô phỏng ghi âm Threads!"
        );
      }
    }
    setIsRecording(true);
  }

  function handleStopRecording() {
    setIsRecording(false);
    if (recorderRef.current && recorderRef.current.state === "recording") {
      recorderRef.current.stop();
      recorderRef.current = null;
      return;
    }
    // Chế độ mô phỏng Voice Note mượt mà khi không có micro
    setVoiceNote({
      duration: formatDuration(Math.max(3, recordSec)),
      label: "Ghi âm giọng nói · Threads Voice",
      audioUrl: "",
    });
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!content.trim() && !mediaUrl && !voiceNote) return;

    // Tự nhận diện thêm #hashtag người dùng gõ trực tiếp trong nội dung
    const inlineTags = content.match(/#[\p{L}\p{N}_]+/gu) || [];
    const mergedTags = Array.from(new Set([...hashtags, ...inlineTags]));

    onSavePost({
      id: editingPost?.id || null,
      content: content.trim(),
      hashtags: mergedTags,
      image: mediaKind === "image" ? mediaUrl : "",
      videoUrl: mediaKind === "video" ? mediaUrl : "",
      photoFilter: mediaKind === "image" ? photoFilter : "none",
      voiceNote,
    });
    onClose();
  }

  const activeFilterObj =
    PHOTO_FILTERS.find((f) => f.id === photoFilter) || PHOTO_FILTERS[0];

  return (
    <div className="composer-backdrop" onClick={onClose}>
      <form
        className="composer-modal"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        {/* Thanh đầu chuẩn Instagram Create / Edit */}
        <div className="composer-head">
          <button
            type="button"
            className="btn-link composer-cancel"
            onClick={onClose}
          >
            Hủy
          </button>
          <strong>
            {editingPost ? "Chỉnh sửa bài viết" : "Tạo bài viết mới"}
          </strong>
          <button type="submit" className="btn-link composer-submit">
            {editingPost ? "Lưu" : "Chia sẻ"}
          </button>
        </div>

        <div className="composer-body">
          {/* Tác giả */}
          <div className="composer-author">
            {profile.avatarImage ? (
              <img
                src={profile.avatarImage}
                alt={profile.name}
                className="avatar-circle avatar-img"
              />
            ) : (
              <div
                className="avatar-circle"
                style={{ background: profile.avatarBg }}
              >
                {profile.avatarText}
              </div>
            )}
            <div>
              <strong>{profile.name}</strong>
              <span>{profile.handle}</span>
            </div>
          </div>

          {/* Ô nhập nội dung */}
          <textarea
            rows={4}
            placeholder="Viết chú thích, chia sẻ cảm nghĩ hoặc gắn #hashtag..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            autoFocus
          />

          {/* Xem trước ảnh / video & bộ lọc màu chuẩn Instagram */}
          {mediaUrl && (
            <div className="composer-media-preview">
              {mediaKind === "video" ? (
                <video src={mediaUrl} controls className="composer-video" />
              ) : (
                <img
                  src={mediaUrl}
                  alt="Xem trước"
                  style={{ filter: activeFilterObj.css }}
                />
              )}
              <button
                type="button"
                className="remove-img-btn"
                onClick={() => {
                  setMediaUrl("");
                  setMediaKind("");
                  setPhotoFilter("none");
                }}
              >
                ✕ Gỡ media
              </button>

              {mediaKind === "image" && (
                <div className="composer-filters-row">
                  {PHOTO_FILTERS.map((flt) => (
                    <button
                      key={flt.id}
                      type="button"
                      className={`sort-pill ${
                        photoFilter === flt.id ? "active" : ""
                      }`}
                      onClick={() => setPhotoFilter(flt.id)}
                    >
                      {flt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Xem trước Voice Note kiểu Threads */}
          {(isRecording || voiceNote) && (
            <div className="threads-voice-box composer-voice">
              {isRecording ? (
                <div className="voice-recording-row">
                  <span className="rec-dot" />
                  <strong>Đang ghi âm... {formatDuration(recordSec)}</strong>
                  <div className="voice-bars playing">
                    <span />
                    <span />
                    <span />
                    <span />
                    <span />
                  </div>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={handleStopRecording}
                  >
                    Dừng
                  </button>
                </div>
              ) : (
                <div className="voice-preview-row">
                  <span className="voice-mic-icon">🎙️</span>
                  <div className="voice-meta">
                    <strong>{voiceNote.label}</strong>
                    <span>Thời lượng: {voiceNote.duration}</span>
                    {voiceNote.audioUrl && (
                      <audio controls src={voiceNote.audioUrl} className="voice-audio-el" />
                    )}
                  </div>
                  <button
                    type="button"
                    className="btn-mini"
                    onClick={() => setVoiceNote(null)}
                  >
                    ✕ Xóa
                  </button>
                </div>
              )}
              {recordHint && <small className="voice-hint">{recordHint}</small>}
            </div>
          )}

          {/* Thanh công cụ gắn Ảnh/Video & nút Voice kiểu Threads */}
          <div className="composer-tools-bar">
            <label className="btn-ghost file-label">
              🖼️ Ảnh / Video
              <input
                type="file"
                accept="image/*,video/*"
                hidden
                onChange={handlePickMedia}
              />
            </label>

            <button
              type="button"
              className={`btn-ghost ${isRecording ? "recording-btn" : ""}`}
              onClick={isRecording ? handleStopRecording : handleStartRecording}
            >
              {isRecording ? "⏹ Dừng ghi Voice" : "🎙️ Đăng Voice (Threads)"}
            </button>
          </div>

          {/* Khu vực gắn #hashtag */}
          <div className="composer-hashtag-box">
            <div className="hashtag-input-row">
              <input
                type="text"
                placeholder="Thêm #hashtag (ví dụ: #React)..."
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddTag(tagInput);
                  }
                }}
              />
              <button
                type="button"
                className="btn-mini"
                onClick={() => handleAddTag(tagInput)}
              >
                + Gắn #
              </button>
            </div>

            {hashtags.length > 0 && (
              <div className="picked-tags-row">
                {hashtags.map((tag) => (
                  <span key={tag} className="picked-tag-chip">
                    {tag}
                    <button type="button" onClick={() => handleRemoveTag(tag)}>
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}

            <div className="suggested-tags-row">
              {SUGGESTED_HASHTAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className="suggest-tag-btn"
                  onClick={() => handleAddTag(tag)}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

export default PostComposerModal;

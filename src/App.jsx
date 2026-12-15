import { useEffect, useState } from "react";
import "./App.css";
import webBgImg from "./assets/images/web-bg.jpg";
import SidebarNav from "./components/SidebarNav";
import FeedInstagram from "./components/FeedInstagram";
import YopeProfileSpace from "./components/YopeProfileSpace";
import ExplorePanel from "./components/ExplorePanel";
import {
  CLASS_FRIENDS,
  INITIAL_NOTES,
  INITIAL_POSTS,
  INITIAL_PROFILE,
} from "./data/mockSocialData";

const REACTION_EMOJI_MAP = {
  like: "👍",
  love: "❤️",
  haha: "😆",
  wow: "😮",
  sad: "😢",
};

const STORAGE_KEYS = {
  POSTS: "letters_social_posts_v4",
  PROFILE: "letters_social_profile_v4",
  NOTES: "letters_social_notes_v1",
};

// Đọc dữ liệu từ localStorage, nếu chưa có thì dùng dữ liệu mẫu
function loadFromStorage(key, fallbackValue) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallbackValue;
  } catch {
    return fallbackValue;
  }
}

// Lưu dữ liệu vào localStorage an toàn
function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    alert(
      "Bộ nhớ trình duyệt đã đầy (ảnh quá nặng). Hãy thử ảnh dung lượng nhỏ hơn nhé!"
    );
  }
}

// Lấy giờ hiện tại dạng HH:MM
function getCurrentTime() {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, "0");
  const m = String(now.getMinutes()).padStart(2, "0");
  return `${h}:${m}`;
}

function App() {
  const [activeTab, setActiveTab] = useState("feed");
  const [showFeed, setShowFeed] = useState(true);

  // State tìm kiếm & lọc bài viết ở cột Khám phá bên phải
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest"); // "newest" | "popular" | "photos"
  const [selectedAuthorId, setSelectedAuthorId] = useState("");

  const [posts, setPosts] = useState(() =>
    loadFromStorage(STORAGE_KEYS.POSTS, INITIAL_POSTS)
  );
  const [profile, setProfile] = useState(() =>
    loadFromStorage(STORAGE_KEYS.PROFILE, INITIAL_PROFILE)
  );
  const [notes, setNotes] = useState(() =>
    loadFromStorage(STORAGE_KEYS.NOTES, INITIAL_NOTES)
  );

  // Đồng bộ tiêu đề tab trình duyệt khi tổng số bài viết thay đổi
  useEffect(() => {
    document.title = `MXH - ${posts.length} bài viết`;
  }, [posts.length]);

  // Luôn đồng bộ đúng đường dẫn ảnh AI gốc từ Vite (kể cả khi đổi base /b3/ hay deploy GitHub Pages),
  // chỉ giữ nguyên các ảnh Base64 (data:...) do người dùng tự tải từ thiết bị lên
  useEffect(() => {
    setPosts((prev) => {
      let changed = false;
      const updated = prev.map((post) => {
        const sample = INITIAL_POSTS.find((p) => p.id === post.id);
        const isUserUpload = post.image && post.image.startsWith("data:");
        if (sample && !isUserUpload && post.image !== sample.image) {
          changed = true;
          return { ...post, image: sample.image };
        }
        return post;
      });
      const existingIds = new Set(updated.map((p) => p.id));
      const missingSamples = INITIAL_POSTS.filter((p) => !existingIds.has(p.id));
      if (missingSamples.length > 0) {
        changed = true;
        return [...updated, ...missingSamples];
      }
      return changed ? updated : prev;
    });

    setProfile((prev) => {
      const isUserAvatar =
        prev.avatarImage && prev.avatarImage.startsWith("data:");
      const nextAvatar = isUserAvatar
        ? prev.avatarImage
        : INITIAL_PROFILE.avatarImage;
      const needAvatar = nextAvatar !== prev.avatarImage;

      const updatedWall = (prev.wallPhotos || []).map((photo) => {
        const sample = INITIAL_PROFILE.wallPhotos.find((w) => w.id === photo.id);
        if (!sample) return photo;
        const isUserPhoto = photo.image && photo.image.startsWith("data:");
        const nextImage = isUserPhoto ? photo.image : sample.image;
        const nextSticker =
          photo.sticker !== undefined ? photo.sticker : sample.sticker;
        if (nextImage !== photo.image || nextSticker !== photo.sticker) {
          return { ...photo, image: nextImage, sticker: nextSticker };
        }
        return photo;
      });

      const wallChanged = updatedWall.some(
        (w, i) => w !== (prev.wallPhotos || [])[i]
      );
      if (!needAvatar && !wallChanged) return prev;
      return {
        ...prev,
        avatarImage: nextAvatar,
        wallPhotos: updatedWall,
      };
    });
  }, []);

  // Tự động lưu State vào localStorage
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.POSTS, posts);
  }, [posts]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.PROFILE, profile);
  }, [profile]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.NOTES, notes);
  }, [notes]);

  // Đăng bài viết mới lên đầu bảng tin
  function handleAddPost(content, imageBase64) {
    const newPost = {
      id: Date.now(),
      authorId: "",
      author: profile.name,
      avatarText: profile.avatarEmoji || profile.avatarText,
      avatarImage: profile.avatarImage || "",
      avatarBg: profile.avatarBg,
      time: getCurrentTime(),
      content: content || (imageBase64 ? "" : "Chia sẻ một khoảnh khắc mới ✨"),
      likes: 0,
      myReaction: "",
      reactionSummary: ["❤️"],
      saved: false,
      image: imageBase64,
      comments: [],
    };
    setPosts((prev) => [newPost, ...prev]);
  }

  // Thả cảm xúc kiểu Facebook (chọn 1 trong 5 cảm xúc; bấm lại cùng cảm xúc thì gỡ bỏ)
  function handleReactPost(postId, reactionId) {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        const prevReaction = post.myReaction || (post.liked ? "love" : "");
        const isRemoving = prevReaction === reactionId;
        const nextReaction = isRemoving ? "" : reactionId;

        let nextLikes = post.likes;
        if (!prevReaction && nextReaction) nextLikes += 1;
        if (prevReaction && !nextReaction) nextLikes = Math.max(0, nextLikes - 1);

        const baseSummary = post.reactionSummary || ["👍", "❤️"];
        const nextEmoji = REACTION_EMOJI_MAP[nextReaction];
        const nextSummary = nextEmoji
          ? [nextEmoji, ...baseSummary.filter((e) => e !== nextEmoji)].slice(0, 3)
          : baseSummary;

        return {
          ...post,
          liked: Boolean(nextReaction),
          myReaction: nextReaction,
          likes: nextLikes,
          reactionSummary: nextSummary,
        };
      })
    );
  }

  // Nhấp đúp vào ảnh (nếu chưa thả cảm xúc thì tự thả tim ❤️)
  function handleDoubleLike(postId) {
    setPosts((prev) =>
      prev.map((post) => {
        const hasReacted = Boolean(post.myReaction || post.liked);
        if (post.id !== postId || hasReacted) return post;
        const baseSummary = post.reactionSummary || ["👍", "❤️"];
        return {
          ...post,
          liked: true,
          myReaction: "love",
          likes: post.likes + 1,
          reactionSummary: ["❤️", ...baseSummary.filter((e) => e !== "❤️")].slice(
            0,
            3
          ),
        };
      })
    );
  }

  // Bật / tắt lưu bài viết vào mục Bài đã lưu trong Trang cá nhân
  function handleToggleSavePost(postId) {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId ? { ...post, saved: !post.saved } : post
      )
    );
  }

  // Thêm bình luận mới vào bài viết
  function handleAddComment(postId, text) {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId
          ? {
              ...post,
              comments: [
                ...post.comments,
                {
                  id: Date.now(),
                  author: profile.name,
                  time: getCurrentTime(),
                  text,
                  replies: [],
                },
              ],
            }
          : post
      )
    );
  }

  // Trả lời một bình luận theo dạng cây (giống Facebook)
  function handleAddReply(postId, commentId, text) {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        return {
          ...post,
          comments: post.comments.map((cmt) => {
            if (cmt.id !== commentId) return cmt;
            return {
              ...cmt,
              replies: [
                ...(cmt.replies || []),
                {
                  id: Date.now(),
                  author: profile.name,
                  time: getCurrentTime(),
                  text,
                },
              ],
            };
          }),
        };
      })
    );
  }

  // Quản lý ghi chú nhanh ở cột Khám phá
  function handleAddNote(text) {
    setNotes((prev) => [{ id: `n-${Date.now()}`, text, done: false }, ...prev]);
  }

  function handleToggleNote(noteId) {
    setNotes((prev) =>
      prev.map((n) => (n.id === noteId ? { ...n, done: !n.done } : n))
    );
  }

  function handleDeleteNote(noteId) {
    setNotes((prev) => prev.filter((n) => n.id !== noteId));
  }

  // Chọn bạn ở cột phải -> lọc bài viết & quay về Bảng tin
  function handleSelectAuthor(authorId) {
    setSelectedAuthorId(authorId);
    setActiveTab("feed");
  }

  // Xóa toàn bộ bộ lọc tìm kiếm
  function handleClearFilter() {
    setSearchQuery("");
    setSortBy("newest");
    setSelectedAuthorId("");
  }

  // Khôi phục dữ liệu mẫu ban đầu
  function handleResetData() {
    if (!window.confirm("Bạn có muốn khôi phục lại dữ liệu mẫu ban đầu không?")) {
      return;
    }
    localStorage.removeItem(STORAGE_KEYS.POSTS);
    localStorage.removeItem(STORAGE_KEYS.PROFILE);
    localStorage.removeItem(STORAGE_KEYS.NOTES);
    setPosts(INITIAL_POSTS);
    setProfile(INITIAL_PROFILE);
    setNotes(INITIAL_NOTES);
    handleClearFilter();
    setActiveTab("feed");
  }

  // Tính toán danh sách bài viết sau khi tìm kiếm / lọc / sắp xếp
  const filteredPosts = posts
    .filter((post) => {
      if (selectedAuthorId && post.authorId !== selectedAuthorId) return false;
      if (sortBy === "photos" && !post.image) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        return (
          post.author.toLowerCase().includes(q) ||
          post.content.toLowerCase().includes(q)
        );
      }
      return true;
    })
    .sort((a, b) => (sortBy === "popular" ? b.likes - a.likes : 0));

  // Nhãn mô tả bộ lọc đang bật
  const selectedFriend = CLASS_FRIENDS.find((f) => f.id === selectedAuthorId);
  const filterParts = [];
  if (selectedFriend) filterParts.push(`Bạn: ${selectedFriend.name}`);
  if (searchQuery.trim()) filterParts.push(`Từ khóa: "${searchQuery.trim()}"`);
  if (sortBy === "popular") filterParts.push("Nhiều cảm xúc nhất");
  if (sortBy === "photos") filterParts.push("Chỉ bài có ảnh");
  const activeFilterLabel =
    filterParts.length > 0 ? `Đang lọc — ${filterParts.join(" · ")}` : "";

  return (
    <>
      {/* Lớp hình nền cố định phía dưới (mượt trên Điện thoại, Điện thoại gập, iPad và Laptop) */}
      <div
        className="page-bg-fixed"
        style={{ backgroundImage: `url(${webBgImg})` }}
        aria-hidden="true"
      />

      {/* Bố cục 3 cột luôn cố định -> không bao giờ bị nhảy giao diện */}
      <div className="app-layout">
        {/* Cột 1: Thanh điều hướng */}
        <SidebarNav
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          postCount={posts.length}
          profile={profile}
          onResetData={handleResetData}
        />

        {/* Cột 2: Nội dung chính (Bảng tin hoặc Trang cá nhân) */}
        <main
          className={`center-column ${
            activeTab === "explore" ? "hide-on-mobile" : ""
          }`}
        >
          {activeTab === "profile" ? (
            <YopeProfileSpace
              profile={profile}
              savedPosts={posts.filter((p) => p.saved)}
              onUpdateProfile={setProfile}
              onToggleSavePost={handleToggleSavePost}
            />
          ) : (
            <FeedInstagram
              posts={filteredPosts}
              totalCount={posts.length}
              activeFilterLabel={activeFilterLabel}
              onClearFilter={handleClearFilter}
              showFeed={showFeed}
              onToggleFeed={() => setShowFeed((prev) => !prev)}
              onAddPost={handleAddPost}
              onReactPost={handleReactPost}
              onDoubleLike={handleDoubleLike}
              onToggleSavePost={handleToggleSavePost}
              onAddComment={handleAddComment}
              onAddReply={handleAddReply}
            />
          )}
        </main>

        {/* Cột 3: Bảng Khám phá & Tiện ích lớp học (luôn cố định bên phải) */}
        <div
          className={`right-column ${
            activeTab === "explore" ? "show-on-mobile" : ""
          }`}
        >
          <ExplorePanel
            friends={CLASS_FRIENDS}
            posts={posts}
            searchQuery={searchQuery}
            onSearchChange={(val) => {
              setSearchQuery(val);
              if (activeTab === "profile") setActiveTab("feed");
            }}
            sortBy={sortBy}
            onSortChange={(val) => {
              setSortBy(val);
              if (activeTab === "profile") setActiveTab("feed");
            }}
            selectedAuthorId={selectedAuthorId}
            onSelectAuthor={handleSelectAuthor}
            notes={notes}
            onAddNote={handleAddNote}
            onToggleNote={handleToggleNote}
            onDeleteNote={handleDeleteNote}
          />
        </div>
      </div>
    </>
  );
}

export default App;

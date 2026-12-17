import { useEffect, useState } from "react";
import "./App.css";
import webBgImg from "./assets/images/web-bg.jpg";
import TopBar from "./components/TopBar";
import BottomNav from "./components/BottomNav";
import FeedInstagram from "./components/FeedInstagram";
import ExplorePanel from "./components/ExplorePanel";
import ReelsTab from "./components/ReelsTab";
import ActivityTab from "./components/ActivityTab";
import YopeProfileSpace from "./components/YopeProfileSpace";
import MessengerChatPopup from "./components/MessengerChatPopup";
import {
  CLASS_FRIENDS,
  INITIAL_ACTIVITIES,
  INITIAL_CONVERSATIONS,
  INITIAL_POSTS,
  INITIAL_PROFILE,
  INITIAL_REELS,
} from "./data/mockSocialData";

const REACTION_EMOJI_MAP = {
  like: "👍",
  love: "❤️",
  haha: "😆",
  wow: "😮",
  sad: "😢",
};

const STORAGE_KEYS = {
  POSTS: "mini_social_posts_v1",
  PROFILE: "mini_social_profile_v1",
  CHATS: "mini_social_chats_v1",
  REELS: "mini_social_reels_v1",
  ACTIVITIES: "mini_social_activities_v1",
};

function loadFromStorage(key, fallbackValue) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallbackValue;
  } catch {
    return fallbackValue;
  }
}

function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    alert(
      "Bộ nhớ trình duyệt đã đầy (ảnh quá nặng). Hãy thử chọn ảnh nhẹ hơn nhé!"
    );
  }
}

function getCurrentTime() {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, "0");
  const m = String(now.getMinutes()).padStart(2, "0");
  return `${h}:${m}`;
}

function App() {
  // 5 tab điều hướng ở đáy giống Instagram: "home" | "search" | "reels" | "activity" | "profile"
  const [activeTab, setActiveTab] = useState("home");

  // Tìm kiếm & lọc bài viết
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [selectedAuthorId, setSelectedAuthorId] = useState("");

  // Hộp chat nổi kiểu Facebook Messenger (ẩn mặc định, bấm Nhắn tin mới hiện)
  const [chatFriendId, setChatFriendId] = useState(null);
  const [chatMinimized, setChatMinimized] = useState(false);

  // Dữ liệu lưu tự động vào localStorage
  const [posts, setPosts] = useState(() =>
    loadFromStorage(STORAGE_KEYS.POSTS, INITIAL_POSTS)
  );
  const [profile, setProfile] = useState(() =>
    loadFromStorage(STORAGE_KEYS.PROFILE, INITIAL_PROFILE)
  );
  const [conversations, setConversations] = useState(() =>
    loadFromStorage(STORAGE_KEYS.CHATS, INITIAL_CONVERSATIONS)
  );
  const [reels, setReels] = useState(() =>
    loadFromStorage(STORAGE_KEYS.REELS, INITIAL_REELS)
  );
  const [activities, setActivities] = useState(() =>
    loadFromStorage(STORAGE_KEYS.ACTIVITIES, INITIAL_ACTIVITIES)
  );

  // Đồng bộ đường dẫn ảnh AI gốc từ Vite (tránh lỗi vỡ ảnh khi đổi base /b3/), giữ nguyên ảnh người dùng upload (data:)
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
      return changed ? updated : prev;
    });

    setReels((prev) => {
      let changed = false;
      const updated = prev.map((reel) => {
        const sample = INITIAL_REELS.find((r) => r.id === reel.id);
        if (sample && reel.poster !== sample.poster) {
          changed = true;
          return { ...reel, poster: sample.poster };
        }
        return reel;
      });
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

  // Tự động lưu vào localStorage
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.POSTS, posts);
  }, [posts]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.PROFILE, profile);
  }, [profile]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.CHATS, conversations);
  }, [conversations]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.REELS, reels);
  }, [reels]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.ACTIVITIES, activities);
  }, [activities]);

  // Đồng bộ tiêu đề tab trình duyệt
  useEffect(() => {
    document.title = `MINI SOCIAL - ${posts.length} bài viết`;
  }, [posts.length]);

  // Ghi nhận thông báo hoạt động mới vào tab Trái tim
  function pushActivity(icon, message, friendId = "") {
    const newItem = {
      id: `act-${Date.now()}`,
      actor: profile.name,
      friendId,
      icon,
      avatarBg: profile.avatarBg,
      message,
      time: `Vừa xong · ${getCurrentTime()}`,
      read: false,
    };
    setActivities((prev) => [newItem, ...prev].slice(0, 25));
  }

  // Đăng bài viết mới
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
    pushActivity("📝", "đã đăng một bài viết mới lên Trang chủ.");
  }

  // Thích / thả cảm xúc (chọn 1 lần, các lần bấm tiếp tăng +1)
  function handleLike(id, reactionId = "love") {
    const emoji = REACTION_EMOJI_MAP[reactionId] || "❤️";
    const target = posts.find((p) => p.id === id);

    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== id) return post;
        const baseSummary = post.reactionSummary || ["👍", "❤️"];
        const nextSummary = [
          emoji,
          ...baseSummary.filter((e) => e !== emoji),
        ].slice(0, 3);

        return {
          ...post,
          likes: post.likes + 1,
          myReaction: reactionId,
          reactionSummary: nextSummary,
        };
      })
    );

    if (target) {
      pushActivity(
        emoji,
        `đã thả cảm xúc vào bài viết của ${target.author}.`,
        target.authorId || ""
      );
    }
  }

  // Lưu / bỏ lưu bài viết
  function handleToggleSavePost(postId) {
    const target = posts.find((p) => p.id === postId);
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId ? { ...post, saved: !post.saved } : post
      )
    );
    if (target && !target.saved) {
      pushActivity("🔖", `đã lưu bài viết của ${target.author}.`);
    }
  }

  // Thêm bình luận mới
  function handleAddComment(postId, text) {
    const target = posts.find((p) => p.id === postId);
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
    if (target) {
      pushActivity(
        "💬",
        `đã bình luận vào bài viết của ${target.author}: "${text}"`,
        target.authorId || ""
      );
    }
  }

  // Trả lời bình luận theo dạng cây Facebook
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
    pushActivity("↩️", `đã trả lời một bình luận: "${text}"`);
  }

  // Xóa riêng từng bản tin
  function handleDeletePost(id) {
    const target = posts.find((p) => p.id === id);
    setPosts((prev) => prev.filter((post) => post.id !== id));
    if (target) {
      pushActivity("🗑️", `đã xóa bài viết của ${target.author}.`);
    }
  }

  // Khôi phục 5 bài viết mẫu
  function handleRestorePosts() {
    setPosts(INITIAL_POSTS);
  }

  // Thả tim video ngắn (Reels)
  function handleLikeReel(reelId) {
    const target = reels.find((r) => r.id === reelId);
    setReels((prev) =>
      prev.map((reel) =>
        reel.id === reelId
          ? { ...reel, liked: true, likes: reel.likes + 1 }
          : reel
      )
    );
    if (target) {
      pushActivity(
        "🎬",
        `đã thả tim video ngắn của ${target.author}.`,
        target.authorId || ""
      );
    }
  }

  // Đánh dấu tất cả thông báo đã đọc
  function handleMarkAllRead() {
    setActivities((prev) => prev.map((item) => ({ ...item, read: true })));
  }

  // Mở / đóng hộp chat nổi kiểu Facebook Messenger
  function handleOpenChat(friendId) {
    setChatFriendId(friendId);
    setChatMinimized(false);
  }

  function handleCloseChat() {
    setChatFriendId(null);
    setChatMinimized(false);
  }

  function handleSendMessage(friendId, text) {
    const newMsg = {
      id: `m-${Date.now()}`,
      sender: "me",
      text,
      time: getCurrentTime(),
      reaction: "",
    };
    setConversations((prev) => ({
      ...prev,
      [friendId]: [...(prev[friendId] || []), newMsg],
    }));
  }

  function handleReactMessage(friendId, msgId, emoji) {
    setConversations((prev) => ({
      ...prev,
      [friendId]: (prev[friendId] || []).map((msg) =>
        msg.id === msgId
          ? { ...msg, reaction: msg.reaction === emoji ? "" : emoji }
          : msg
      ),
    }));
  }

  function handleClearFilter() {
    setSearchQuery("");
    setSortBy("newest");
    setSelectedAuthorId("");
  }

  function handleViewPostInHome(authorId) {
    setSelectedAuthorId(authorId);
    setActiveTab("home");
  }

  // Khôi phục toàn bộ dữ liệu mẫu
  function handleResetData() {
    if (!window.confirm("Bạn có muốn khôi phục lại toàn bộ dữ liệu mẫu không?")) {
      return;
    }
    Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
    setPosts(INITIAL_POSTS);
    setProfile(INITIAL_PROFILE);
    setConversations(INITIAL_CONVERSATIONS);
    setReels(INITIAL_REELS);
    setActivities(INITIAL_ACTIVITIES);
    handleClearFilter();
    handleCloseChat();
    setActiveTab("home");
  }

  // Lọc & sắp xếp danh sách bài viết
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

  const selectedFriend = CLASS_FRIENDS.find((f) => f.id === selectedAuthorId);
  const filterParts = [];
  if (selectedFriend) filterParts.push(`Bạn: ${selectedFriend.name}`);
  if (searchQuery.trim()) filterParts.push(`Từ khóa: "${searchQuery.trim()}"`);
  if (sortBy === "popular") filterParts.push("Nhiều thích nhất");
  if (sortBy === "photos") filterParts.push("Chỉ bài có ảnh");
  const activeFilterLabel =
    filterParts.length > 0 ? `Đang lọc — ${filterParts.join(" · ")}` : "";

  const activeChatFriend = CLASS_FRIENDS.find((f) => f.id === chatFriendId);
  const unreadCount = activities.filter((a) => !a.read).length;

  return (
    <>
      {/* Hình nền bầu trời pha lê cố định phía dưới (mượt trên Điện thoại, Điện thoại gập, iPad & Laptop) */}
      <div
        className="page-bg-fixed"
        style={{ backgroundImage: `url(${webBgImg})` }}
        aria-hidden="true"
      />

      {/* Khung ứng dụng MINI SOCIAL phong cách Instagram */}
      <div className="ig-app-shell">
        <TopBar
          friends={CLASS_FRIENDS}
          onOpenChat={handleOpenChat}
          onResetData={handleResetData}
          onGoHome={() => {
            handleClearFilter();
            setActiveTab("home");
          }}
        />

        <main className="ig-main-container">
          {activeTab === "home" && (
            <FeedInstagram
              posts={filteredPosts}
              totalCount={posts.length}
              activeFilterLabel={activeFilterLabel}
              onClearFilter={handleClearFilter}
              onAddPost={handleAddPost}
              onLike={handleLike}
              onToggleSave={handleToggleSavePost}
              onAddComment={handleAddComment}
              onAddReply={handleAddReply}
              onDeletePost={handleDeletePost}
              onRestorePosts={handleRestorePosts}
              onOpenChat={handleOpenChat}
            />
          )}

          {activeTab === "search" && (
            <ExplorePanel
              friends={CLASS_FRIENDS}
              posts={posts}
              filteredPosts={filteredPosts}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              sortBy={sortBy}
              onSortChange={setSortBy}
              selectedAuthorId={selectedAuthorId}
              onSelectAuthor={setSelectedAuthorId}
              onClearFilter={handleClearFilter}
              activeChatFriendId={chatFriendId}
              onOpenChat={handleOpenChat}
              onViewPostInHome={handleViewPostInHome}
            />
          )}

          {activeTab === "reels" && (
            <ReelsTab
              reels={reels}
              onLikeReel={handleLikeReel}
              onOpenChat={handleOpenChat}
            />
          )}

          {activeTab === "activity" && (
            <ActivityTab
              activities={activities}
              onMarkAllRead={handleMarkAllRead}
              onOpenChat={handleOpenChat}
            />
          )}

          {activeTab === "profile" && (
            <YopeProfileSpace
              profile={profile}
              savedPosts={posts.filter((p) => p.saved)}
              onUpdateProfile={setProfile}
              onToggleSavePost={handleToggleSavePost}
            />
          )}
        </main>

        {/* Thanh điều hướng cố định ở đáy màn hình với 5 icon chuẩn Instagram */}
        <BottomNav
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          unreadCount={unreadCount}
        />
      </div>

      {/* Hộp chat nổi ở góc dưới bên phải giống Facebook (chỉ hiện khi bấm Nhắn tin) */}
      {activeChatFriend && (
        <MessengerChatPopup
          friend={activeChatFriend}
          messages={conversations[activeChatFriend.id] || []}
          isMinimized={chatMinimized}
          onToggleMinimize={() => setChatMinimized((prev) => !prev)}
          onClose={handleCloseChat}
          onSendMessage={handleSendMessage}
          onReactMessage={handleReactMessage}
        />
      )}
    </>
  );
}

export default App;

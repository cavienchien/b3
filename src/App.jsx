/* ============================================================================
   FILE: src/App.jsx — TRUNG TÂM ĐIỀU PHỐI TOÀN BỘ ỨNG DỤNG MINI SOCIAL
   Mục lục nhanh (Ctrl + F để tìm):
   - [PHẦN 1] Khai báo key localStorage & hàm hỗ trợ đọc/lưu
   - [PHẦN 2] Khai báo các State chính (Tab, Theme, Tìm kiếm, Follow, Stories, Posts...)
   - [PHẦN 3] Các useEffect đồng bộ giao diện Trắng/Đen, ảnh AI & lưu localStorage
   - [PHẦN 4] Các hàm xử lý Bài viết (Đăng/Sửa, Ràng buộc 1 lượt tương tác, Bình luận, Xóa)
   - [PHẦN 5] Các hàm xử lý Video ngắn AI, Follow kiểu TikTok, Chia sẻ & Stories
   - [PHẦN 6] Các hàm xử lý Thông báo tự động đọc, Lịch sử tìm kiếm & Tin nhắn Direct
   - [PHẦN 7] Giao diện JSX kết nối 5 tab đáy + Trang Cài đặt + các Modal
   ============================================================================ */
import { useCallback, useEffect, useState } from "react";
import "./App.css";
import ThanhTieuDe from "./components/ThanhTieuDe";
import ThanhDieuHuongDay from "./components/ThanhDieuHuongDay";
import BangTinTrangChu from "./components/BangTinTrangChu";
import TimKiemKhamPha from "./components/TimKiemKhamPha";
import VideoNgan from "./components/VideoNgan";
import HoatDongGanDay from "./components/HoatDongGanDay";
import TrangCaNhan from "./components/TrangCaNhan";
import TrangCaiDat from "./components/TrangCaiDat";
import HopDangSuaBai from "./components/HopDangSuaBai";
import TrinhXemStory from "./components/TrinhXemStory";
import HopNhanTin from "./components/HopNhanTin";
import {
  CLASS_FRIENDS,
  INITIAL_ACTIVITIES,
  INITIAL_CONVERSATIONS,
  INITIAL_FOLLOWING_IDS,
  INITIAL_POSTS,
  INITIAL_PROFILE,
  INITIAL_REELS,
  INITIAL_STORIES,
} from "./data/duLieuMau";
import bgGardenDay from "./assets/images/bg-garden-day.jpg";
import bgGardenNight from "./assets/images/bg-garden-night.jpg";

// [PHẦN 1] KHAI BÁO CẢM XÚC, KEY LOCALSTORAGE & HÀM HỖ TRỢ
const REACTION_EMOJI_MAP = {
  like: "👍",
  love: "❤️",
  haha: "😆",
  wow: "😮",
  sad: "😢",
};

const STORAGE_KEYS = {
  POSTS: "mini_social_posts_v3",
  PROFILE: "mini_social_profile_v3",
  CHATS: "mini_social_chats_v3",
  REELS: "mini_social_reels_v3",
  ACTIVITIES: "mini_social_activities_v3",
  FOLLOWING: "mini_social_following_v1",
  SEARCHES: "mini_social_searches_v1",
  SETTINGS: "mini_social_settings_v1",
  THEME: "mini_social_theme_v1",
};

const INITIAL_SETTINGS = {
  showActivityStatus: true,
  privateAccount: false,
  enableNotifications: true,
};

const INITIAL_SEARCHES = ["#React", "#Sunset", "Trà sữa"];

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
      "Bộ nhớ trình duyệt đã đầy (ảnh/video quá nặng). Hãy thử tệp nhẹ hơn nhé!"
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
  // [PHẦN 2] CÁC STATE CHÍNH CỦA ỨNG DỤNG
  // Các tab chính: "home" | "search" | "reels" | "activity" | "profile" | "settings"
  const [activeTab, setActiveTab] = useState("home");

  // Chế độ nền Trắng / Đen & Cài đặt cá nhân
  const [theme, setTheme] = useState(() =>
    loadFromStorage(STORAGE_KEYS.THEME, "light")
  );
  const [settings, setSettings] = useState(() =>
    loadFromStorage(STORAGE_KEYS.SETTINGS, INITIAL_SETTINGS)
  );

  // Tìm kiếm, bộ lọc & lịch sử tìm kiếm cũ
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [selectedAuthorId, setSelectedAuthorId] = useState("");
  const [recentSearches, setRecentSearches] = useState(() =>
    loadFromStorage(STORAGE_KEYS.SEARCHES, INITIAL_SEARCHES)
  );

  // Hệ thống Follow & Bạn bè kiểu TikTok
  const [followingIds, setFollowingIds] = useState(() =>
    loadFromStorage(STORAGE_KEYS.FOLLOWING, INITIAL_FOLLOWING_IDS)
  );

  // Stories (tận dụng video AI)
  const [activeStoryIndex, setActiveStoryIndex] = useState(null);
  const [viewedStoryIds, setViewedStoryIds] = useState([]);
  const [likedStoryIds, setLikedStoryIds] = useState([]);

  // Modal Đăng bài / Chỉnh sửa bài viết chuẩn Instagram
  const [composerOpen, setComposerOpen] = useState(false);
  const [editingPost, setEditingPost] = useState(null);

  // Hộp tin nhắn Instagram Direct
  const [directOpen, setDirectOpen] = useState(false);
  const [chatFriendId, setChatFriendId] = useState(CLASS_FRIENDS[0].id);

  // Dữ liệu ứng dụng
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

  // [PHẦN 3] CÁC USEEFFECT: ĐỔI NỀN TRẮNG/ĐEN, ĐỒNG BỘ ẢNH AI & LƯU LOCALSTORAGE
  // Áp dụng giao diện Trắng / Đen
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    saveToStorage(STORAGE_KEYS.THEME, theme);
  }, [theme]);

  // Đồng bộ đường dẫn ảnh AI gốc từ Vite (không ghi đè ảnh Base64 người dùng upload)
  useEffect(() => {
    setPosts((prev) => {
      let changed = false;
      const updated = prev.map((post) => {
        const sample = INITIAL_POSTS.find((p) => p.id === post.id);
        if (!sample) return post;
        const isUserImg = post.image && post.image.startsWith("data:");
        const nextImg = isUserImg ? post.image : sample.image;
        const nextA = sample.videoFrameA || post.videoFrameA;
        const nextB = sample.videoFrameB || post.videoFrameB;
        const nextVoice =
          sample.voiceNote && post.voiceNote && !post.voiceNote.script
            ? { ...post.voiceNote, script: sample.voiceNote.script }
            : post.voiceNote;
        if (
          nextImg !== post.image ||
          nextA !== post.videoFrameA ||
          nextB !== post.videoFrameB ||
          nextVoice !== post.voiceNote
        ) {
          changed = true;
          return {
            ...post,
            image: nextImg,
            videoFrameA: nextA,
            videoFrameB: nextB,
            voiceNote: nextVoice,
          };
        }
        return post;
      });
      return changed ? updated : prev;
    });

    setReels((prev) => {
      let changed = false;
      const updated = prev.map((reel) => {
        const sample = INITIAL_REELS.find((r) => r.id === reel.id);
        if (
          sample &&
          (reel.frameA !== sample.frameA ||
            reel.frameB !== sample.frameB ||
            reel.poster !== sample.poster)
        ) {
          changed = true;
          return {
            ...reel,
            poster: sample.poster,
            frameA: sample.frameA,
            frameB: sample.frameB,
          };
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
        if (nextImage !== photo.image) {
          return { ...photo, image: nextImage };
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

  // Tự động lưu state vào localStorage
  useEffect(() => saveToStorage(STORAGE_KEYS.POSTS, posts), [posts]);
  useEffect(() => saveToStorage(STORAGE_KEYS.PROFILE, profile), [profile]);
  useEffect(() => saveToStorage(STORAGE_KEYS.CHATS, conversations), [conversations]);
  useEffect(() => saveToStorage(STORAGE_KEYS.REELS, reels), [reels]);
  useEffect(() => saveToStorage(STORAGE_KEYS.ACTIVITIES, activities), [activities]);
  useEffect(() => saveToStorage(STORAGE_KEYS.FOLLOWING, followingIds), [followingIds]);
  useEffect(() => saveToStorage(STORAGE_KEYS.SEARCHES, recentSearches), [recentSearches]);
  useEffect(() => saveToStorage(STORAGE_KEYS.SETTINGS, settings), [settings]);

  useEffect(() => {
    document.title = `MINI SOCIAL - ${posts.length} bài viết`;
  }, [posts.length]);

  // [PHẦN 4] CÁC HÀM XỬ LÝ BÀI VIẾT (ĐĂNG / SỬA / RÀNG BUỘC 1 TƯƠNG TÁC / BÌNH LUẬN / XÓA)
  // Ghi nhận hoạt động mới (chỉ ghi khi cài đặt Thông báo đang bật)
  function pushActivity({
    icon,
    message,
    detailNote = "",
    targetTab = "home",
    targetPostId = null,
    previewImage = "",
  }) {
    if (!settings.enableNotifications) return;
    const newItem = {
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      actor: profile.name,
      icon,
      avatarBg: profile.avatarBg,
      message,
      detailNote,
      targetTab,
      targetPostId,
      previewImage,
      time: `Vừa xong · ${getCurrentTime()}`,
      read: false,
    };
    setActivities((prev) => [newItem, ...prev].slice(0, 30));
  }

  // Lưu bài viết mới hoặc lưu sau khi chỉnh sửa từ PostComposerModal
  function handleSaveComposerPost(payload) {
    if (payload.id) {
      setPosts((prev) =>
        prev.map((post) =>
          post.id === payload.id
            ? {
                ...post,
                content: payload.content,
                hashtags: payload.hashtags,
                image: payload.image,
                videoUrl: payload.videoUrl,
                photoFilter: payload.photoFilter,
                voiceNote: payload.voiceNote,
                edited: true,
              }
            : post
        )
      );
      pushActivity({
        icon: "✏️",
        message: "đã chỉnh sửa một bài viết trên Trang chủ.",
        detailNote: payload.content || "Đã cập nhật nội dung bài viết.",
        targetTab: "home",
        targetPostId: payload.id,
        previewImage: payload.image || "",
      });
      return;
    }

    const newPost = {
      id: Date.now(),
      authorId: "",
      author: profile.name,
      avatarText: profile.avatarEmoji || profile.avatarText,
      avatarImage: profile.avatarImage || "",
      avatarBg: profile.avatarBg,
      time: getCurrentTime(),
      topic: payload.voiceNote
        ? "Voice Threads"
        : payload.videoUrl
        ? "Video"
        : "Bài mới",
      content: payload.content,
      hashtags: payload.hashtags || [],
      likes: 0,
      myReaction: "",
      reactionSummary: ["❤️"],
      saved: false,
      image: payload.image || "",
      videoUrl: payload.videoUrl || "",
      photoFilter: payload.photoFilter || "none",
      voiceNote: payload.voiceNote || null,
      comments: [],
    };
    setPosts((prev) => [newPost, ...prev]);
    pushActivity({
      icon: payload.voiceNote ? "🎙️" : "📝",
      message: payload.voiceNote
        ? "đã đăng một bài Voice mới kiểu Threads."
        : "đã đăng một bài viết mới lên Trang chủ.",
      detailNote: payload.content || "Bài viết vừa được chia sẻ.",
      targetTab: "home",
      targetPostId: newPost.id,
      previewImage: payload.image || "",
    });
  }

  // RÀNG BUỘC TƯƠNG TÁC: Mỗi người tối đa 1 cảm xúc trên 1 bài viết (chọn mới +1, đổi emoji +0, bấm lại bỏ -1)
  function handleReactPost(postId, reactionId) {
    const target = posts.find((p) => p.id === postId);
    let actionType = "";

    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        const prevReaction = post.myReaction || "";
        const isRemoving = prevReaction === reactionId;
        const nextReaction = isRemoving ? "" : reactionId;

        let nextLikes = post.likes;
        if (!prevReaction && nextReaction) {
          nextLikes += 1;
          actionType = "add";
        } else if (prevReaction && !nextReaction) {
          nextLikes = Math.max(0, nextLikes - 1);
          actionType = "remove";
        } else {
          actionType = "switch";
        }

        const emoji = REACTION_EMOJI_MAP[nextReaction];
        const baseSummary = post.reactionSummary || ["👍", "❤️"];
        const nextSummary = emoji
          ? [emoji, ...baseSummary.filter((e) => e !== emoji)].slice(0, 3)
          : baseSummary;

        return {
          ...post,
          likes: nextLikes,
          myReaction: nextReaction,
          reactionSummary: nextSummary,
        };
      })
    );

    if (target && actionType === "add") {
      pushActivity({
        icon: REACTION_EMOJI_MAP[reactionId] || "❤️",
        message: `đã thả cảm xúc vào bài viết của ${target.author}.`,
        detailNote: target.content,
        targetTab: "home",
        targetPostId: target.id,
        previewImage: target.image || "",
      });
    }
  }

  // Nhấp đúp ảnh: chỉ thả tim nếu CHƯA tương tác (không cộng dồn quá 1 lần)
  function handleDoubleLike(postId) {
    const target = posts.find((p) => p.id === postId);
    if (!target || target.myReaction) return;
    handleReactPost(postId, "love");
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
      pushActivity({
        icon: "🔖",
        message: `đã lưu bài viết của ${target.author}.`,
        detailNote: target.content,
        targetTab: "profile",
        previewImage: target.image || "",
      });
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
      pushActivity({
        icon: "💬",
        message: `đã bình luận vào bài viết của ${target.author}.`,
        detailNote: `Nội dung bình luận: "${text}"`,
        targetTab: "home",
        targetPostId: target.id,
        previewImage: target.image || "",
      });
    }
  }

  // Trả lời bình luận dạng cây Facebook
  function handleAddReply(postId, commentId, text) {
    const target = posts.find((p) => p.id === postId);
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
    if (target) {
      pushActivity({
        icon: "↩️",
        message: `đã trả lời bình luận trong bài viết của ${target.author}.`,
        detailNote: `Phản hồi: "${text}"`,
        targetTab: "home",
        targetPostId: target.id,
      });
    }
  }

  // Xóa riêng từng bài viết
  function handleDeletePost(id) {
    const target = posts.find((p) => p.id === id);
    setPosts((prev) => prev.filter((post) => post.id !== id));
    if (target) {
      pushActivity({
        icon: "🗑️",
        message: `đã xóa bài viết của ${target.author}.`,
        detailNote: target.content,
        targetTab: "home",
      });
    }
  }

  // [PHẦN 5] CÁC HÀM XỬ LÝ VIDEO NGẮN AI, FOLLOW KIỂU TIKTOK, CHIA SẺ & STORIES
  // RÀNG BUỘC TƯƠNG TÁC VIDEO NGẮN: tối đa 1 lượt thích/video (bấm lại sẽ bỏ thích -1)
  function handleToggleLikeReel(reelId) {
    const target = reels.find((r) => r.id === reelId);
    setReels((prev) =>
      prev.map((reel) => {
        if (reel.id !== reelId) return reel;
        const nextLiked = !reel.liked;
        return {
          ...reel,
          liked: nextLiked,
          likes: nextLiked ? reel.likes + 1 : Math.max(0, reel.likes - 1),
        };
      })
    );
    if (target && !target.liked) {
      pushActivity({
        icon: "🎬",
        message: `đã thả tim video ngắn của ${target.author}.`,
        detailNote: target.title,
        targetTab: "reels",
        previewImage: target.frameA || target.poster,
      });
    }
  }

  // Follow / Bỏ follow kiểu TikTok
  function handleToggleFollow(userId) {
    const user = CLASS_FRIENDS.find((u) => u.id === userId);
    const alreadyFollowing = followingIds.includes(userId);
    setFollowingIds((prev) =>
      alreadyFollowing ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
    if (user && !alreadyFollowing) {
      pushActivity({
        icon: user.followsMe ? "🤝" : "➕",
        message: user.followsMe
          ? `và ${user.name} đã trở thành Bạn bè!`
          : `đã bắt đầu follow ${user.name}.`,
        detailNote: `${user.name} (${user.handle}) — ${user.status}`,
        targetTab: "profile",
      });
    }
  }

  // Chia sẻ bài viết / video / trả lời Story sang Instagram Direct
  function handleSharePostToFriend(post, friendId) {
    const friend = CLASS_FRIENDS.find((f) => f.id === friendId);
    const sharedMsg = {
      id: `m-${Date.now()}`,
      sender: "me",
      text: "Xem bài viết này nè!",
      time: getCurrentTime(),
      reaction: "",
      sharedPost: {
        author: post.author,
        content: post.content,
        image: post.image || "",
      },
    };
    setConversations((prev) => ({
      ...prev,
      [friendId]: [...(prev[friendId] || []), sharedMsg],
    }));
    if (friend) {
      pushActivity({
        icon: "✈️",
        message: `đã chia sẻ bài viết đến ${friend.name}.`,
        detailNote: post.content,
        targetTab: "home",
        targetPostId: post.id,
        previewImage: post.image || "",
      });
    }
  }

  function handleShareReelToFriend(reel, friendId) {
    const friend = CLASS_FRIENDS.find((f) => f.id === friendId);
    const sharedMsg = {
      id: `m-${Date.now()}`,
      sender: "me",
      text: "Xem video ngắn AI này cực cuốn nè!",
      time: getCurrentTime(),
      reaction: "",
      sharedPost: {
        author: `🎬 Reel · ${reel.author}`,
        content: reel.title,
        image: reel.frameA || reel.poster || "",
      },
    };
    setConversations((prev) => ({
      ...prev,
      [friendId]: [...(prev[friendId] || []), sharedMsg],
    }));
    if (friend) {
      pushActivity({
        icon: "✈️",
        message: `đã chia sẻ video ngắn đến ${friend.name}.`,
        detailNote: reel.title,
        targetTab: "reels",
        previewImage: reel.frameA || "",
      });
    }
  }

  function handleReplyStory(story, text) {
    if (!story.authorId || story.authorId === "chau") return;
    const replyMsg = {
      id: `m-${Date.now()}`,
      sender: "me",
      text,
      time: getCurrentTime(),
      reaction: "",
      sharedPost: {
        author: `Story của ${story.fullName}`,
        content: story.caption,
        image: story.frameA || "",
      },
    };
    setConversations((prev) => ({
      ...prev,
      [story.authorId]: [...(prev[story.authorId] || []), replyMsg],
    }));
  }

  const handleMarkStoryViewed = useCallback((storyId) => {
    setViewedStoryIds((prev) =>
      prev.includes(storyId) ? prev : [...prev, storyId]
    );
  }, []);

  function handleToggleLikeStory(storyId) {
    setLikedStoryIds((prev) =>
      prev.includes(storyId)
        ? prev.filter((id) => id !== storyId)
        : [...prev, storyId]
    );
  }

  // [PHẦN 6] CÁC HÀM XỬ LÝ THÔNG BÁO, LỊCH SỬ TÌM KIẾM & TIN NHẮN INSTAGRAM DIRECT
  // Tự động đánh dấu đã đọc khi bấm vào xem chi tiết 1 thông báo
  function handleMarkOneActivityRead(actId) {
    setActivities((prev) =>
      prev.map((item) => (item.id === actId ? { ...item, read: true } : item))
    );
  }

  function handleJumpToActivityTarget(act) {
    if (act.targetTab) {
      setActiveTab(act.targetTab);
    }
    if (act.targetPostId) {
      setTimeout(() => {
        const el = document.getElementById(`post-${act.targetPostId}`);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 120);
    }
  }

  // Lưu lịch sử tìm kiếm
  function handleCommitSearch(term) {
    const clean = term.trim();
    if (!clean) return;
    setRecentSearches((prev) => [
      clean,
      ...prev.filter((item) => item.toLowerCase() !== clean.toLowerCase()),
    ].slice(0, 8));
  }

  function handleRemoveSearchHistory(term) {
    setRecentSearches((prev) => prev.filter((item) => item !== term));
  }

  function handleClearSearchHistory() {
    setRecentSearches([]);
  }

  function handleClickHashtag(tag) {
    setSearchQuery(tag);
    handleCommitSearch(tag);
    setSelectedAuthorId("");
    setActiveTab("home");
  }

  function handleOpenDirect(friendId) {
    if (friendId) setChatFriendId(friendId);
    setDirectOpen(true);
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
    setFollowingIds(INITIAL_FOLLOWING_IDS);
    setRecentSearches(INITIAL_SEARCHES);
    setSettings(INITIAL_SETTINGS);
    setTheme("light");
    handleClearFilter();
    setDirectOpen(false);
    setActiveTab("home");
  }

  // Lọc & sắp xếp danh sách 12 bài viết (hỗ trợ cả #hashtag)
  const filteredPosts = posts
    .filter((post) => {
      if (selectedAuthorId && post.authorId !== selectedAuthorId) return false;
      if (sortBy === "photos" && !post.image && !post.videoUrl) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const tagMatch = (post.hashtags || []).some((t) =>
          t.toLowerCase().includes(q)
        );
        // [PHẦN 7] GIAO DIỆN CHÍNH MINI SOCIAL (TOPBAR + 5 TAB + TRANG CÀI ĐẶT + CÁC MODAL)
  return (
          post.author.toLowerCase().includes(q) ||
          (post.content || "").toLowerCase().includes(q) ||
          (post.topic || "").toLowerCase().includes(q) ||
          tagMatch
        );
      }
      return true;
    })
    .sort((a, b) => (sortBy === "popular" ? b.likes - a.likes : 0));

  const selectedFriend = CLASS_FRIENDS.find((f) => f.id === selectedAuthorId);
  const filterParts = [];
  if (selectedFriend) filterParts.push(`Tài khoản: ${selectedFriend.name}`);
  if (searchQuery.trim()) filterParts.push(`Từ khóa: "${searchQuery.trim()}"`);
  if (sortBy === "popular") filterParts.push("Nhiều tương tác nhất");
  if (sortBy === "photos") filterParts.push("Chỉ bài có ảnh / video");
  const activeFilterLabel =
    filterParts.length > 0 ? `Đang lọc — ${filterParts.join(" · ")}` : "";

  const unreadCount = activities.filter((a) => !a.read).length;

  // [PHẦN 7] GIAO DIỆN CHÍNH MINI SOCIAL (TOPBAR + 5 TAB + TRANG CÀI ĐẶT + CÁC MODAL)
  return (
    <div className="ig-app-shell">
      {/* Ảnh nền cố định phía sau (chuyển mượt giữa vườn hoa ban ngày & ngôi nhà lên đèn ban đêm) */}
      <div className="ambient-scene-bg" aria-hidden="true">
        <div
          className="ambient-scene-layer layer-day"
          style={{ backgroundImage: `url(${bgGardenDay})` }}
        />
        <div
          className="ambient-scene-layer layer-night"
          style={{ backgroundImage: `url(${bgGardenNight})` }}
        />
        <div className="ambient-scene-veil" />
      </div>

      <ThanhTieuDe
        onOpenDirect={() => handleOpenDirect()}
        onGoHome={() => {
          handleClearFilter();
          setActiveTab("home");
        }}
      />

      <main className={`ig-main-container tab-${activeTab}`}>
        {activeTab === "home" && (
          <BangTinTrangChu
            profile={profile}
            posts={filteredPosts}
            friends={CLASS_FRIENDS}
            stories={INITIAL_STORIES}
            viewedStoryIds={viewedStoryIds}
            showActivityStatus={settings.showActivityStatus}
            totalCount={posts.length}
            activeFilterLabel={activeFilterLabel}
            onClearFilter={handleClearFilter}
            onOpenComposer={() => {
              setEditingPost(null);
              setComposerOpen(true);
            }}
            onOpenStory={(idx) => setActiveStoryIndex(idx)}
            onReactPost={handleReactPost}
            onDoubleLike={handleDoubleLike}
            onToggleSave={handleToggleSavePost}
            onAddComment={handleAddComment}
            onAddReply={handleAddReply}
            onEditPost={(post) => {
              setEditingPost(post);
              setComposerOpen(true);
            }}
            onDeletePost={handleDeletePost}
            onRestorePosts={() => setPosts(INITIAL_POSTS)}
            onSharePostToFriend={handleSharePostToFriend}
            onClickHashtag={handleClickHashtag}
          />
        )}

        {activeTab === "search" && (
          <TimKiemKhamPha
            friends={CLASS_FRIENDS}
            followingIds={followingIds}
            showActivityStatus={settings.showActivityStatus}
            posts={posts}
            filteredPosts={filteredPosts}
            searchQuery={searchQuery}
            recentSearches={recentSearches}
            onSearchChange={setSearchQuery}
            onCommitSearch={handleCommitSearch}
            onRemoveSearchHistory={handleRemoveSearchHistory}
            onClearSearchHistory={handleClearSearchHistory}
            sortBy={sortBy}
            onSortChange={setSortBy}
            selectedAuthorId={selectedAuthorId}
            onSelectAuthor={setSelectedAuthorId}
            onClearFilter={handleClearFilter}
            onToggleFollow={handleToggleFollow}
            onViewPostInHome={(authorId) => {
              setSelectedAuthorId(authorId);
              setActiveTab("home");
            }}
          />
        )}

        {activeTab === "reels" && (
          <VideoNgan
            reels={reels}
            friends={CLASS_FRIENDS}
            onToggleLikeReel={handleToggleLikeReel}
            onShareReelToFriend={handleShareReelToFriend}
          />
        )}

        {activeTab === "activity" && (
          <HoatDongGanDay
            activities={activities}
            onMarkOneRead={handleMarkOneActivityRead}
            onJumpToTarget={handleJumpToActivityTarget}
          />
        )}

        {activeTab === "profile" && (
          <TrangCaNhan
            profile={profile}
            friends={CLASS_FRIENDS}
            followingIds={followingIds}
            savedPosts={posts.filter((p) => p.saved)}
            showActivityStatus={settings.showActivityStatus}
            onToggleFollow={handleToggleFollow}
            onOpenSettings={() => setActiveTab("settings")}
            onOpenDirect={handleOpenDirect}
            onUpdateProfile={setProfile}
            onToggleSavePost={handleToggleSavePost}
          />
        )}

        {activeTab === "settings" && (
          <TrangCaiDat
            profile={profile}
            theme={theme}
            settings={settings}
            onChangeTheme={setTheme}
            onUpdateSettings={setSettings}
            onResetData={handleResetData}
            onBack={() => setActiveTab("profile")}
          />
        )}
      </main>

      {/* Thanh điều hướng cố định 5 icon chuẩn Instagram */}
      <ThanhDieuHuongDay
        activeTab={activeTab === "settings" ? "profile" : activeTab}
        onChangeTab={setActiveTab}
        unreadCount={unreadCount}
      />

      {/* Trang / Modal Đăng & Chỉnh sửa bài viết chuẩn Instagram + Voice Threads + #hashtag */}
      {composerOpen && (
        <HopDangSuaBai
          profile={profile}
          editingPost={editingPost}
          onClose={() => {
            setComposerOpen(false);
            setEditingPost(null);
          }}
          onSavePost={handleSaveComposerPost}
        />
      )}

      {/* Trình xem Story toàn màn hình chuẩn Instagram (tận dụng video AI) */}
      {activeStoryIndex !== null && (
        <TrinhXemStory
          stories={INITIAL_STORIES}
          startIndex={activeStoryIndex}
          likedStoryIds={likedStoryIds}
          onToggleLikeStory={handleToggleLikeStory}
          onReplyStory={handleReplyStory}
          onMarkViewed={handleMarkStoryViewed}
          onClose={() => setActiveStoryIndex(null)}
        />
      )}

      {/* Hộp tin nhắn Instagram Direct */}
      {directOpen && (
        <HopNhanTin
          profile={profile}
          friends={CLASS_FRIENDS}
          showActivityStatus={settings.showActivityStatus}
          activeFriendId={chatFriendId}
          conversations={conversations}
          onSelectFriend={setChatFriendId}
          onClose={() => setDirectOpen(false)}
          onSendMessage={handleSendMessage}
          onReactMessage={handleReactMessage}
        />
      )}
    </div>
  );
}

export default App;

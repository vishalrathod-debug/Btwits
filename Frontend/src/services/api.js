import axios from "axios";

// 🔥 BASE INSTANCE
const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// 🔐 AUTO TOKEN
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

//
// 👤 AUTH APIs
//
export const registerUser = async (data) => {
  const res = await API.post("/api/users/register", data);
  return res.data;
};

export const loginUser = async (data) => {
  const res = await API.post("/api/users/login", data);
  return res.data;
};

export const getMe = async () => {
  const res = await API.get("/api/users/me");
  return res.data;
};

export const getUser = async (id) => {
  const res = await API.get(`/api/users/${id}`);
  return res.data;
};

export const updateUser = async (formData) => {
  const res = await API.put("/api/users/update", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};

export const changePassword = async (passwords) => {
  const res = await API.put("/api/users/password", passwords);
  return res.data;
};

export const deleteAccount = async (password) => {
  const res = await API.delete("/api/users/account", {
    data: { password },
  });
  return res.data;
};

export const updatePresence = async () => {
  const res = await API.put("/api/users/presence");
  return res.data;
};

//
// 📝 POSTS APIs
//
export const getAllPosts = async (page = 1, limit = 10) => {
  const res = await API.get(`/api/posts?page=${page}&limit=${limit}`);
  return res.data;
};

export const createPost = async (formData) => {
  const res = await API.post("/api/posts", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data.post;
};

export const deletePost = async (postId) => {
  const res = await API.delete(`/api/posts/${postId}`);
  return res.data;
};

export const toggleLike = async (postId) => {
  const res = await API.post(`/api/posts/${postId}/like`);
  return res.data;
};

//
// ❤️ FOLLOW API
//
export const toggleFollow = async (userId) => {
  // ✅ FIXED: Changed prefix from /api/users to /api/posts to match your router setup
  const res = await API.post(`/api/posts/${userId}/follow`);
  return res.data;
};

//
// 💬 COMMENT APIs
//
export const addComment = async (postId, text) => {
  const res = await API.post(`/api/posts/${postId}/comment`, { text });
  return res.data.comment || res.data;
};

export const getComments = async (postId) => {
  const res = await API.get(`/api/posts/${postId}/comments`);
  return res.data;
};

export const deleteComment = async (commentId) => {
  const res = await API.delete(`/api/posts/comments/${commentId}`);
  return res.data;
};

//
// 👤 USER PROFILE
export const getUserProfile = async (id) => {
  const res = await API.get(`/api/users/profile/${id}`);
  return res.data;
};
// // 🔥 GET USER BY ID
// export const getUserById = async (userId) => {
//   try {
//     const res = await API.get(`/api/users/${userId}`);
//     return res.data; // or res.data.user (depends on backend)
//   } catch (error) {
//     console.error("Get user error:", error);
//     throw error;
//   }
// };

export const getFollowers = async (id) => {
  const res = await API.get(`/api/users/${id}/followers`);
  return res.data;
};

export const getFollowing = async (id) => {
  const res = await API.get(`/api/users/${id}/following`);
  return res.data;
};
export const searchUsers = async (query) => {
  const res = await API.get("/api/users/search", {
    params: { q: query },
  });
  return res.data;
};

export const getChatConversations = async () => {
  const res = await API.get("/api/chat/conversations");
  return res.data;
};

export const createChatConversation = async (participantId) => {
  const res = await API.post("/api/chat/conversations", { participantId });
  return res.data;
};

export const getChatMessages = async (conversationId) => {
  const res = await API.get(
    `/api/chat/conversations/${conversationId}/messages`
  );
  return res.data;
};

export const sendChatMessage = async (
  conversationId,
  text,
  sharedPostId
) => {
  const res = await API.post(
    `/api/chat/conversations/${conversationId}/messages`,
    { text, sharedPostId }
  );
  return res.data;
};

export const markChatSeen = async (conversationId) => {
  const res = await API.put(
    `/api/chat/conversations/${conversationId}/seen`
  );
  return res.data;
};
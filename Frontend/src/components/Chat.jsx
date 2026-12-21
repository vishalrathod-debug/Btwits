import { useContext, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import UserContext from "../context/UserContext";
import {
  createChatConversation,
  getChatConversations,
  getChatMessages,
  getFollowing,
  markChatSeen,
  searchUsers,
  sendChatMessage,
} from "../services/api";

function Chat() {
  const { user } = useContext(UserContext);
  const location = useLocation();
  const navigate = useNavigate();
  const messagesEndRef = useRef(null);
  const [conversations, setConversations] = useState([]);
  const [following, setFollowing] = useState([]);
  const [selectedConversationId, setSelectedConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [loadingFollowing, setLoadingFollowing] = useState(
    () => Boolean(location.state?.sharePostId)
  );
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [text, setText] = useState("");
  const [sharePostId, setSharePostId] = useState(
    () => location.state?.sharePostId || null
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let isCurrent = true;

    getChatConversations()
      .then((data) => {
        if (isCurrent) setConversations(data.conversations || []);
      })
      .catch((requestError) => {
        if (isCurrent) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load conversations."
          );
        }
      })
      .finally(() => {
        if (isCurrent) setLoadingConversations(false);
      });

    return () => {
      isCurrent = false;
    };
  }, []);

  useEffect(() => {
    if (!sharePostId || !user?._id) return;

    let isCurrent = true;

    getFollowing(user._id)
      .then((data) => {
        if (isCurrent) setFollowing(data.users || []);
      })
      .catch((requestError) => {
        if (isCurrent) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load people you follow."
          );
        }
      })
      .finally(() => {
        if (isCurrent) setLoadingFollowing(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [sharePostId, user?._id]);

  useEffect(() => {
    if (!selectedConversationId) return;

    let isCurrent = true;

    getChatMessages(selectedConversationId)
      .then((data) => {
        if (isCurrent) setMessages(data.messages || []);
        return markChatSeen(selectedConversationId);
      })
      .then(() => getChatMessages(selectedConversationId))
      .then((data) => {
        if (isCurrent) setMessages(data.messages || []);
        setConversations((current) =>
          current.map((conversation) =>
            conversation._id === selectedConversationId
              ? { ...conversation, unreadCount: 0 }
              : conversation
          )
        );
      })
      .catch((requestError) => {
        if (isCurrent) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load messages."
          );
        }
      })
      .finally(() => {
        if (isCurrent) setLoadingMessages(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [selectedConversationId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    let isCurrent = true;

    if (searchQuery.trim().length < 2) {
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const data = await searchUsers(searchQuery);
        if (isCurrent) {
          setSearchResults(data.users || []);
        }
      } catch {
        if (isCurrent) setSearchResults([]);
      } finally {
        if (isCurrent) setSearching(false);
      }
    }, 350);

    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [searchQuery]);

  const selectConversation = (conversationId) => {
    setSelectedConversationId(conversationId);
    setLoadingMessages(true);
    setMessages([]);
    setError("");
  };

  const startConversation = async (participantId) => {
    setError("");

    try {
      const data = await createChatConversation(participantId);
      const conversation = data.conversation;

      setConversations((current) => {
        const withoutConversation = current.filter(
          (item) => item._id !== conversation._id
        );
        return [conversation, ...withoutConversation];
      });
      setSearchQuery("");
      setSearchResults([]);
      selectConversation(conversation._id);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to start this conversation."
      );
    }
  };

  const handleSend = async (event) => {
    event.preventDefault();

    if (!selectedConversationId || (!text.trim() && !sharePostId) || sending) {
      return;
    }

    setSending(true);
    setError("");

    try {
      const data = await sendChatMessage(
        selectedConversationId,
        text,
        sharePostId
      );
      const message = data.message;

      setMessages((current) => [...current, message]);
      setText("");
      setSharePostId(null);
      setConversations((current) =>
        current
          .map((conversation) =>
            conversation._id === selectedConversationId
              ? {
                  ...conversation,
                  lastMessage: message,
                  updatedAt: message.createdAt,
                }
              : conversation
          )
          .sort(
            (first, second) =>
              new Date(second.updatedAt) - new Date(first.updatedAt)
          )
      );
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to send your message."
      );
    } finally {
      setSending(false);
    }
  };

  const selectedConversation = conversations.find(
    (conversation) => conversation._id === selectedConversationId
  );
  const selectedPartner = selectedConversation?.participants.find(
    (participant) => participant._id !== user?._id
  );
  const partnerIsOnline = selectedConversation?.isOnline;

  return (
    <div className="mx-auto flex h-[calc(100vh-7rem)] max-w-6xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <aside
        className={`${selectedConversationId ? "hidden md:flex" : "flex"} w-full flex-col border-r border-slate-200 dark:border-slate-800 md:w-80`}
      >
        <div className="border-b border-slate-200 p-4 dark:border-slate-800">
          <h1 className="text-xl font-black text-slate-900 dark:text-white">
            Messages
          </h1>
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => {
              const value = event.target.value;
              setSearchQuery(value);
              setSearchResults([]);
              setSearching(value.trim().length >= 2);
            }}
            placeholder="Find someone..."
            className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>

        <div className="flex-1 overflow-y-auto">
          {sharePostId && searchQuery.trim().length < 2 ? (
            <>
              <div className="border-b border-slate-100 px-4 py-3 dark:border-slate-800">
                <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                  Share post with
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  People you follow
                </p>
              </div>
              {loadingFollowing ? (
                <p className="p-4 text-sm text-slate-500">
                  Loading people you follow...
                </p>
              ) : following.length === 0 ? (
                <p className="p-4 text-sm text-slate-500">
                  You are not following anyone yet.
                </p>
              ) : (
                following.map((participant) => (
                  <button
                    type="button"
                    key={participant._id}
                    onClick={() => startConversation(participant._id)}
                    className="flex w-full items-center gap-3 border-b border-slate-100 p-4 text-left hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900"
                  >
                    <img
                      src={participant.avatar}
                      alt=""
                      className="h-10 w-10 rounded-full object-cover"
                    />
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">
                        @{participant.username}
                      </p>
                      {participant.bio && (
                        <p className="truncate text-xs text-slate-500">
                          {participant.bio}
                        </p>
                      )}
                    </div>
                  </button>
                ))
              )}
            </>
          ) : searchQuery.trim().length >= 2 ? (
            searching ? (
              <p className="p-4 text-sm text-slate-500">Searching...</p>
            ) : searchResults.length === 0 ? (
              <p className="p-4 text-sm text-slate-500">No users found.</p>
            ) : (
              searchResults
                .filter((participant) => participant._id !== user?._id)
                .map((participant) => (
                  <button
                    type="button"
                    key={participant._id}
                    onClick={() => startConversation(participant._id)}
                    className="flex w-full items-center gap-3 border-b border-slate-100 p-4 text-left hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900"
                  >
                    <img
                      src={participant.avatar}
                      alt=""
                      className="h-10 w-10 rounded-full object-cover"
                    />
                    <span className="font-bold text-slate-900 dark:text-white">
                      @{participant.username}
                    </span>
                  </button>
                ))
            )
          ) : loadingConversations ? (
            <p className="p-4 text-sm text-slate-500">Loading conversations...</p>
          ) : conversations.length === 0 ? (
            <p className="p-4 text-sm text-slate-500">
              Search for someone to start chatting.
            </p>
          ) : (
            conversations.map((conversation) => {
              const partner = conversation.participants.find(
                (participant) => participant._id !== user?._id
              );

              return (
                <button
                  type="button"
                  key={conversation._id}
                  onClick={() => selectConversation(conversation._id)}
                  className={`flex w-full items-center gap-3 border-b border-slate-100 p-4 text-left dark:border-slate-800 ${
                    selectedConversationId === conversation._id
                      ? "bg-blue-50 dark:bg-blue-950"
                      : "hover:bg-slate-50 dark:hover:bg-slate-900"
                  }`}
                >
                  <div className="relative shrink-0">
                    <img
                      src={partner?.avatar}
                      alt=""
                      className="h-10 w-10 rounded-full object-cover"
                    />
                    <span
                      aria-label={
                        conversation.isOnline ? "Online" : "Offline"
                      }
                      className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white dark:border-slate-950 ${
                        conversation.isOnline
                          ? "bg-green-500"
                          : "bg-slate-400"
                      }`}
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-slate-900 dark:text-white">
                      @{partner?.username || "Unknown user"}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {conversation.lastMessage?.text ||
                        (conversation.lastMessage?.sharedPost
                          ? "Shared a post"
                          : "Start a conversation")}
                    </p>
                  </div>
                  {conversation.unreadCount > 0 && (
                    <span
                      aria-label={`${conversation.unreadCount} unread messages`}
                      className="ml-auto flex min-w-5 items-center justify-center rounded-full bg-blue-600 px-1.5 py-0.5 text-[10px] font-bold text-white"
                    >
                      {conversation.unreadCount > 99
                        ? "99+"
                        : conversation.unreadCount}
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </aside>

      <section
        className={`${selectedConversationId ? "flex" : "hidden"} min-w-0 flex-1 flex-col md:flex`}
      >
        {!selectedConversationId ? (
          <div className="flex h-full items-center justify-center text-slate-500">
            Select a conversation to start messaging.
          </div>
        ) : (
          <>
            <header className="flex h-16 items-center gap-3 border-b border-slate-200 px-5 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setSelectedConversationId(null)}
                className="rounded-lg px-2 py-1 text-slate-500 md:hidden"
                aria-label="Back to conversations"
              >
                ←
              </button>
              <div>
                <p className="font-bold text-slate-900 dark:text-white">
                  @{selectedPartner?.username || "Conversation"}
                </p>
                {selectedPartner && (
                  <p
                    className={`text-xs ${
                      partnerIsOnline ? "text-green-600" : "text-slate-500"
                    }`}
                  >
                    {partnerIsOnline ? "Online now" : "Offline"}
                  </p>
                )}
              </div>
            </header>

            <div className="flex-1 overflow-y-auto p-5">
              {loadingMessages ? (
                <p className="text-sm text-slate-500">Loading messages...</p>
              ) : messages.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Send the first message.
                </p>
              ) : (
                messages.map((message) => {
                  const isOwn = message.sender?._id === user?._id;

                  return (
                    <div
                      key={message._id}
                      className={`mb-3 flex ${isOwn ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[75%] rounded-2xl px-4 py-3 ${
                          isOwn
                            ? "bg-blue-600 text-white"
                            : "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white"
                        }`}
                      >
                        {message.text && <p className="whitespace-pre-wrap">{message.text}</p>}
                        {isOwn && message.seenAt && (
                          <p className="mt-1 text-[10px] opacity-70">
                            Seen · removes after 24 hours
                          </p>
                        )}
                        {message.sharedPost && (
                          <button
                            type="button"
                            onClick={() =>
                              navigate(
                                `/profile/${message.sharedPost.user?._id}`
                              )
                            }
                            className="mt-2 block w-full rounded-xl bg-black/10 p-3 text-left"
                          >
                            <span className="text-xs font-bold">
                              @{message.sharedPost.user?.username}
                            </span>
                            <span className="mt-1 block text-sm">
                              {message.sharedPost.content}
                            </span>
                            {message.sharedPost.media?.[0]?.url && (
                              <img
                                src={message.sharedPost.media[0].url}
                                alt=""
                                className="mt-2 max-h-48 w-full rounded-lg object-cover"
                              />
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {sharePostId && (
              <div className="border-t border-slate-200 px-5 py-3 text-sm text-blue-600 dark:border-slate-800">
                Sharing a post. Send a message or tap send to share it.
                <button
                  type="button"
                  onClick={() => setSharePostId(null)}
                  className="ml-2 font-bold"
                >
                  Cancel
                </button>
              </div>
            )}

            {error && (
              <p role="alert" className="px-5 py-2 text-sm text-red-600">
                {error}
              </p>
            )}

            <form
              onSubmit={handleSend}
              className="flex gap-2 border-t border-slate-200 p-4 dark:border-slate-800"
            >
              <input
                value={text}
                onChange={(event) => setText(event.target.value)}
                placeholder="Write a message..."
                maxLength={1000}
                className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              <button
                type="submit"
                disabled={(!text.trim() && !sharePostId) || sending}
                className="rounded-xl bg-blue-600 px-5 text-sm font-bold text-white disabled:bg-blue-300"
              >
                {sending ? "Sending..." : "Send"}
              </button>
            </form>
          </>
        )}
      </section>
    </div>
  );
}

export default Chat;

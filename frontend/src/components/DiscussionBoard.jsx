import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ThumbsUp, MessageCircle, Send } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export default function DiscussionBoard({ roomId, currentUser, members }) {
  const [posts, setPosts] = useState([]);
  const [newPostContent, setNewPostContent] = useState('');
  const [replyContent, setReplyContent] = useState({});
  const [activeReplyPostId, setActiveReplyPostId] = useState(null);

  const fetchPosts = async () => {
    try {
      const res = await axios.get(`${API_URL}/rooms/${roomId}/posts`);
      setPosts(res.data);
    } catch (err) {
      console.error("Failed to fetch posts", err);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [roomId]);

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!newPostContent.trim()) return;

    try {
      await axios.post(`${API_URL}/rooms/${roomId}/posts`, {
        content: newPostContent,
        user_id: currentUser.id
      });
      setNewPostContent('');
      fetchPosts();
    } catch (err) {
      console.error("Failed to create post", err);
    }
  };

  const handleUpvote = async (postId) => {
    try {
      await axios.post(`${API_URL}/posts/${postId}/upvote`);
      fetchPosts(); // Refresh to update count
    } catch (err) {
      console.error("Failed to upvote", err);
    }
  };

  const handleCreateComment = async (postId, e) => {
    e.preventDefault();
    const content = replyContent[postId];
    if (!content || !content.trim()) return;

    try {
      await axios.post(`${API_URL}/posts/${postId}/comments`, {
        content: content,
        user_id: currentUser.id
      });
      setReplyContent({ ...replyContent, [postId]: '' });
      setActiveReplyPostId(null);
      fetchPosts();
    } catch (err) {
      console.error("Failed to create comment", err);
    }
  };

  const getUserName = (userId) => {
    const member = members.find(m => m.id === userId);
    return member ? member.name : 'Unknown User';
  };

  return (
    <div className="w-full max-w-3xl mx-auto h-full flex flex-col pt-4">
      {/* Create Post Area */}
      <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-100 mb-8 hover:shadow-lg transition-shadow">
        <form onSubmit={handleCreatePost}>
          <div className="flex items-start">
            <img 
              src={`https://api.dicebear.com/7.x/initials/svg?seed=${currentUser.name}&backgroundColor=6366f1,a855f7&textColor=ffffff`} 
              alt="avatar" 
              className="w-12 h-12 rounded-full shadow-sm mr-4 ring-2 ring-indigo-50 flex-shrink-0"
            />
            <div className="w-full">
              <textarea
                className="w-full p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 focus:outline-none resize-none text-base bg-gray-50/50 hover:bg-white transition-colors"
                rows="3"
                placeholder="Share a thought, question, or idea with the room..."
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
              ></textarea>
              <div className="flex justify-end mt-4">
                <button
                  type="submit"
                  disabled={!newPostContent.trim()}
                  className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold rounded-lg shadow-md hover:shadow-lg hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center active:scale-95"
                >
                  <Send className="w-4 h-4 mr-2" /> Post
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>

      {/* Posts Feed Area */}
      <div className="flex-1 overflow-y-auto pr-2 pb-10 space-y-6">
        {posts.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 border-2 border-dashed border-gray-200 rounded-2xl bg-white/50 text-center">
            <MessageCircle className="w-16 h-16 text-indigo-200 mb-4" />
            <h4 className="text-xl font-extrabold text-gray-800 mb-2">It's quiet here...</h4>
            <p className="text-gray-500 max-w-sm">No posts yet. Be the first to break the ice and start the discussion!</p>
          </div>
        ) : (
          posts.map(post => (
            <div key={post.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <img 
                    src={`https://api.dicebear.com/7.x/initials/svg?seed=${getUserName(post.user_id)}&backgroundColor=6366f1,a855f7&textColor=ffffff`} 
                    alt="avatar" 
                    className="w-10 h-10 rounded-full shadow-sm mr-4 ring-2 ring-indigo-50"
                  />
                  <div>
                    <p className="font-bold text-base text-gray-900">{getUserName(post.user_id)}</p>
                    <p className="text-xs text-gray-400 font-medium">{new Date(post.timestamp).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</p>
                  </div>
                </div>
              </div>
              
              <p className="text-gray-800 whitespace-pre-wrap mt-2 mb-5 text-[15px] leading-relaxed">{post.content}</p>
              
              <div className="flex items-center border-t border-gray-50 pt-4 space-x-6">
                <button 
                  onClick={() => handleUpvote(post.id)}
                  className="flex items-center text-sm font-bold text-gray-500 hover:text-indigo-600 transition-colors bg-gray-50 hover:bg-indigo-50 px-3 py-1.5 rounded-full"
                >
                  <ThumbsUp className="w-4 h-4 mr-2" /> 
                  {post.upvotes}
                </button>
                <button 
                  onClick={() => setActiveReplyPostId(activeReplyPostId === post.id ? null : post.id)}
                  className="flex items-center text-sm font-bold text-gray-500 hover:text-purple-600 transition-colors bg-gray-50 hover:bg-purple-50 px-3 py-1.5 rounded-full"
                >
                  <MessageCircle className="w-4 h-4 mr-2" />
                  {post.comments ? post.comments.length : 0} {post.comments?.length === 1 ? 'Reply' : 'Replies'}
                </button>
              </div>

              {/* Comments Section */}
              {(activeReplyPostId === post.id || (post.comments && post.comments.length > 0)) && (
                <div className="mt-5 pl-4 border-l-2 border-indigo-100 space-y-4">
                  {post.comments && post.comments.map(comment => (
                    <div key={comment.id} className="bg-gray-50/50 p-4 rounded-xl flex items-start">
                      <img 
                        src={`https://api.dicebear.com/7.x/initials/svg?seed=${getUserName(comment.user_id)}&backgroundColor=8b5cf6,d946ef&textColor=ffffff`} 
                        alt="avatar" 
                        className="w-7 h-7 rounded-full shadow-sm mr-3 flex-shrink-0"
                      />
                      <div className="w-full">
                        <div className="flex items-baseline justify-between mb-1">
                          <p className="text-sm font-bold text-gray-900">{getUserName(comment.user_id)}</p>
                          <span className="text-xs text-gray-400 font-medium">{new Date(comment.timestamp).toLocaleTimeString([], { timeStyle: 'short' })}</span>
                        </div>
                        <p className="text-gray-700 text-sm leading-relaxed">{comment.content}</p>
                      </div>
                    </div>
                  ))}

                  {/* Add Reply field */}
                  {activeReplyPostId === post.id && (
                    <form onSubmit={(e) => handleCreateComment(post.id, e)} className="mt-4 flex shadow-sm rounded-xl overflow-hidden border border-gray-200 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-200 transition-all">
                      <input
                        type="text"
                        placeholder="Write a reply..."
                        value={replyContent[post.id] || ''}
                        onChange={(e) => setReplyContent({ ...replyContent, [post.id]: e.target.value })}
                        className="flex-1 text-sm p-3 border-none focus:ring-0"
                      />
                      <button 
                        type="submit"
                        disabled={!replyContent[post.id]?.trim()}
                        className="bg-indigo-50 text-indigo-700 font-bold px-6 text-sm hover:bg-indigo-100 disabled:opacity-50 transition-colors"
                      >
                        Reply
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

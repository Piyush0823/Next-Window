import React, { useState } from "react";
import api from "../api/client";
import VerificationBadge from "./VerificationBadge";
import { useAuth } from "../context/AuthContext";

export default function PostCard({ post, onUpdate }) {
  const { user } = useAuth();
  const [commentText, setCommentText] = useState("");
  const [showComments, setShowComments] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const liked = post.likedBy?.some((id) => id === user?.id || id?._id === user?.id);

  async function handleLike() {
    const { data } = await api.post(`/posts/${post._id}/like`);
    onUpdate({ ...post, likedBy: data.liked ? [...post.likedBy, user.id] : post.likedBy.filter((id) => id !== user.id) });
  }

  async function handleComment(e) {
    e.preventDefault();
    if (!commentText.trim()) return;
    setSubmitting(true);
    try {
      const { data } = await api.post(`/posts/${post._id}/comments`, { body: commentText });
      onUpdate({ ...post, comments: data.comments });
      setCommentText("");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="card">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <strong>{post.author?.fullName}</strong>
        <VerificationBadge tier={post.author?.verificationTier} />
      </div>
      <p className="muted">{new Date(post.createdAt).toLocaleString()}</p>
      {post.title && <h3 style={{ marginBottom: "4px" }}>{post.title}</h3>}
      <p>{post.body}</p>

      <div style={{ display: "flex", gap: "16px", marginTop: "8px" }}>
        <button className="btn btn-secondary" onClick={handleLike}>
          {liked ? "❤️ Liked" : "🤍 Like"} ({post.likedBy?.length || 0})
        </button>
        <button className="btn btn-secondary" onClick={() => setShowComments((s) => !s)}>
          💬 Comments ({post.comments?.length || 0})
        </button>
      </div>

      {showComments && (
        <div style={{ marginTop: "12px" }}>
          {post.comments?.map((c) => (
            <div key={c._id} style={{ borderTop: "1px solid #eee", padding: "8px 0" }}>
              <strong style={{ fontSize: "14px" }}>{c.author?.fullName}</strong>
              <p style={{ margin: "2px 0", fontSize: "14px" }}>{c.body}</p>
            </div>
          ))}
          <form onSubmit={handleComment} style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
            <input
              className="input"
              placeholder="Write a comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />
            <button className="btn" type="submit" disabled={submitting}>
              Post
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

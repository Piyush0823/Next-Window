import React, { useEffect, useState } from "react";
import api from "../api/client";
import PostCard from "../components/PostCard";

export default function FeedPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [body, setBody] = useState("");
  const [title, setTitle] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadPosts();
  }, []);

  function loadPosts() {
    setLoading(true);
    api
      .get("/posts")
      .then(({ data }) => setPosts(data.posts))
      .catch((err) => setError(err?.response?.data?.error || "Couldn't load the feed."))
      .finally(() => setLoading(false));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!body.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      const { data } = await api.post("/posts", { title, body });
      setPosts([data.post, ...posts]);
      setBody("");
      setTitle("");
    } catch (err) {
      setError(err?.response?.data?.error || "Couldn't create the post.");
    } finally {
      setSubmitting(false);
    }
  }

  function handlePostUpdate(updated) {
    setPosts((prev) => prev.map((p) => (p._id === updated._id ? updated : p)));
  }

  return (
    <div className="container">
      <h1>Neighborhood feed</h1>

      {error && <div className="error-box">{error}</div>}

      <form onSubmit={handleSubmit} className="card">
        <input
          className="input"
          placeholder="Title (optional)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={{ marginBottom: "8px" }}
        />
        <textarea
          className="input"
          placeholder="What's happening in your neighborhood?"
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />
        <button className="btn" type="submit" disabled={submitting} style={{ marginTop: "8px" }}>
          {submitting ? "Posting..." : "Post"}
        </button>
      </form>

      {loading ? (
        <p className="muted">Loading feed...</p>
      ) : posts.length === 0 ? (
        <p className="muted">No posts yet. Be the first to share something!</p>
      ) : (
        posts.map((post) => <PostCard key={post._id} post={post} onUpdate={handlePostUpdate} />)
      )}
    </div>
  );
}

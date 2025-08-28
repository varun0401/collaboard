import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import './BoardDetails.css';

interface Post {
  id: string;
  title: string;
  content: string;
  authorId: string;
  authorName: string;
}

export default function BoardDetails() {
  const { boardId } = useParams();
  const [posts, setPosts] = useState<Post[]>([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [expandedPosts, setExpandedPosts] = useState<string[]>([]);

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const fetchPosts = async () => {
    try {
      const res = await axios.get(`http://localhost:4000/posts/board/${boardId}`);
      setPosts(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const createPost = async () => {
    if (!title.trim() || !content.trim()) return;

    try {
      await axios.post(
        `http://localhost:4000/posts`,
        { title, content, boardId },
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      );
      setTitle('');
      setContent('');
      fetchPosts();
    } catch (err) {
      console.error(err);
    }
  };

  const deletePost = async (postId: string) => {
    try {
      await axios.delete(`http://localhost:4000/posts/${postId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      fetchPosts();
    } catch (err) {
      console.error(err);
    }
  };

  const toggleExpand = (postId: string) => {
    setExpandedPosts((prev) =>
      prev.includes(postId) ? prev.filter((id) => id !== postId) : [...prev, postId]
    );
  };

  useEffect(() => {
    fetchPosts();
  }, [boardId]);

return (
  <div className="board-details-page">
    <div className="board-details-container">
      <h2>Board Posts</h2>

      <div className="post-form">
        <input
          type="text"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <textarea
          placeholder="Content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
        <button onClick={createPost}>Post</button>
      </div>

      <ul className="posts-list">
        {posts.map((post) => {
          const isExpanded = expandedPosts.includes(post.id);
          return (
            <motion.li
              key={post.id}
              className="post-card"
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="post-title" onClick={() => toggleExpand(post.id)}>
                <strong>{post.title}</strong>
              </div>

              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    className="post-content"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <p>{post.content}</p>
                    <small>By {post.authorName}</small>
                  </motion.div>
                )}
              </AnimatePresence>

              {post.authorId === user.id && (
                <button
                  className="delete-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    deletePost(post.id);
                  }}
                >
                  Delete
                </button>
              )}
            </motion.li>
          );
        })}
      </ul>
    </div>
  </div>
);

}

import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { safeCopyToClipboard } from '../utils/clipboardProtection';
import { getUserProfile } from '../utils/userProfile';
import { useAuth } from '../AuthContext';
import { 
  getPostLikes, 
  hasUserLikedPost, 
  togglePostLike,
  getPostCommentCount 
} from '../utils/forumApi';

function Forum({ posts, updatePost }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [postStats, setPostStats] = useState({}); // { postId: { likes, comments, hasLiked } }

  // Load stats for all posts
  useEffect(() => {
    const loadPostStats = async () => {
      const stats = {};
      
      for (const post of posts) {
        const [likesResult, commentsResult, likedResult] = await Promise.all([
          getPostLikes(post.id),
          getPostCommentCount(post.id),
          user ? hasUserLikedPost(post.id, user.id) : Promise.resolve({ success: true, liked: false })
        ]);

        stats[post.id] = {
          likes: likesResult.success ? likesResult.count : 0,
          comments: commentsResult.success ? commentsResult.count : 0,
          hasLiked: likedResult.success ? likedResult.liked : false
        };
      }

      setPostStats(stats);
    };

    loadPostStats();
  }, [posts, user]);

  const toggleLike = async (e, postId) => {
    e.stopPropagation();
    
    if (!user) {
      alert('Please sign in to like posts');
      return;
    }

    const result = await togglePostLike(postId, user.id);
    if (result.success) {
      setPostStats(prev => ({
        ...prev,
        [postId]: {
          ...prev[postId],
          hasLiked: result.liked,
          likes: result.liked ? (prev[postId]?.likes || 0) + 1 : (prev[postId]?.likes || 1) - 1
        }
      }));
    }
  };

  const sharePost = async (e, post) => {
    e.stopPropagation(); // Prevent navigation when clicking share button
    const shareData = {
      title: post.title,
      text: post.description,
      url: `${window.location.origin}/post/${post.id}`
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        const linkText = `${post.title}\n${post.description}\n${window.location.origin}/post/${post.id}`;
        const success = await safeCopyToClipboard(linkText, 'post link');
        if (success) {
          alert('Link copied to clipboard!');
        }
      }
    } catch (err) {
      console.log('Error sharing:', err);
    }
  };

  // Extract unique categories from posts
  const categories = useMemo(() => {
    const cats = new Set(posts.map(post => post.category).filter(Boolean));
    return ['all', ...Array.from(cats)];
  }, [posts]);

  // Filter and sort posts
  const filteredPosts = useMemo(() => {
    let filtered = posts;

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(post =>
        post.title.toLowerCase().includes(query) ||
        post.description.toLowerCase().includes(query) ||
        post.author?.toLowerCase().includes(query) ||
        post.tags?.some(tag => tag.toLowerCase().includes(query))
      );
    }

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(post => post.category === selectedCategory);
    }

    // Sort posts - pinned posts always first
    const sorted = [...filtered].sort((a, b) => {
      // Pinned posts always come first
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      
      // Then apply regular sorting
      switch (sortBy) {
        case 'newest':
          return new Date(b.timestamp) - new Date(a.timestamp);
        case 'oldest':
          return new Date(a.timestamp) - new Date(b.timestamp);
        case 'title':
          return a.title.localeCompare(b.title);
        case 'popular':
          return (postStats[b.id]?.likes || 0) - (postStats[a.id]?.likes || 0);
        default:
          return 0;
      }
    });

    return sorted;
  }, [posts, searchQuery, selectedCategory, sortBy, postStats]);

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="forum-container with-padding">
      <div className="container">
        <div className="forum-header">
          <h1 className="forum-title">Community Forum</h1>
          <p className="forum-subtitle">Join the conversation and share your thoughts</p>
        </div>

        <div className="forum-controls">
          <div className="search-bar">
            <svg className="search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/>
              <path d="m21 21-4.35-4.35"/>
            </svg>
            <input
              type="text"
              placeholder="Search posts, authors, tags..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
            {searchQuery && (
              <button 
                className="search-clear"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>

          <div className="filter-controls">
            <div className="control-group">
              <label htmlFor="category-filter">Category:</label>
              <select
                id="category-filter"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="filter-select"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            <div className="control-group">
              <label htmlFor="sort-select">Sort by:</label>
              <select
                id="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="filter-select"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="title">Title (A-Z)</option>
                <option value="popular">Most Popular</option>
              </select>
            </div>
          </div>
        </div>

        <div className="forum-stats">
          <span className="stat-item">
            <strong>{filteredPosts.length}</strong> {filteredPosts.length === 1 ? 'post' : 'posts'} found
          </span>
          {searchQuery && (
            <span className="stat-item">
              Searching for: <strong>"{searchQuery}"</strong>
            </span>
          )}
        </div>

        <div className="posts-grid">
          {filteredPosts.length > 0 ? (
            filteredPosts.map((post) => (
              <article 
                key={post.id} 
                className={`post-card glass-card ${post.pinned ? 'pinned-post' : ''}`}
                onClick={() => navigate(`/post/${post.id}`)}
                style={{ cursor: 'pointer' }}
              >
                {post.pinned && (
                  <div className="pinned-badge">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M16 9V4h1c.55 0 1-.45 1-1s-.45-1-1-1H7c-.55 0-1 .45-1 1s.45 1 1 1h1v5c0 1.66-1.34 3-3 3v2h5.97v7l1 1 1-1v-7H19v-2c-1.66 0-3-1.34-3-3z"/>
                    </svg>
                    Pinned
                  </div>
                )}
                
                <div className="post-header">
                  <div className="post-meta">
                    {post.category && (
                      <span className="post-category">{post.category}</span>
                    )}
                    <span className="post-date">{formatDate(post.timestamp)}</span>
                  </div>
                  {post.author && (
                    <div className="post-author">
                      <div className="author-avatar">
                        {getUserProfile(post.author).profilePicture ? (
                          <img 
                            src={getUserProfile(post.author).profilePicture} 
                            alt={getUserProfile(post.author).nickname}
                            className="author-avatar-img"
                          />
                        ) : (
                          post.author.charAt(0).toUpperCase()
                        )}
                      </div>
                      <span className="author-name">{getUserProfile(post.author).nickname}</span>
                    </div>
                  )}
                </div>

                <h3 className="post-title">{post.title}</h3>
                <p className="post-description">
                  {post.description.length > 200 
                    ? post.description.substring(0, 200) + '...' 
                    : post.description}
                </p>

                {post.imageUrl && (
                  <div className="post-image">
                    <img src={post.imageUrl} alt={post.title} loading="lazy" />
                  </div>
                )}

                {post.tags && post.tags.length > 0 && (
                  <div className="post-tags">
                    {post.tags.map((tag, index) => (
                      <span key={index} className="post-tag">#{tag}</span>
                    ))}
                  </div>
                )}

                <div className="post-footer">
                  <div className="post-actions">
                    <button 
                      className={`action-btn ${postStats[post.id]?.hasLiked ? 'liked' : ''}`}
                      onClick={(e) => toggleLike(e, post.id)}
                      aria-label="Like post"
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill={postStats[post.id]?.hasLiked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                      </svg>
                      <span>{postStats[post.id]?.likes || 0}</span>
                    </button>
                    <button 
                      className="action-btn"
                      aria-label="Comment on post"
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                      </svg>
                      <span>{postStats[post.id]?.comments || 0}</span>
                    </button>
                    <button 
                      className="action-btn"
                      onClick={(e) => sharePost(e, post)}
                      aria-label="Share post"
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="18" cy="5" r="3"/>
                        <circle cx="6" cy="12" r="3"/>
                        <circle cx="18" cy="19" r="3"/>
                        <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
                        <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
                      </svg>
                    </button>
                  </div>
                </div>
              </article>
            ))
          ) : (
            <div className="no-results">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="11" cy="11" r="8"/>
                <path d="m21 21-4.35-4.35"/>
              </svg>
              <h3>No posts found</h3>
              <p>Try adjusting your search or filters</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Forum;

import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { safeCopyToClipboard } from '../utils/clipboardProtection';
import { getUserProfile } from '../utils/userProfile';
import { useAuth } from '../AuthContext';
import {
  getPostComments,
  addPostComment,
  getPostLikes,
  hasUserLikedPost,
  togglePostLike
} from '../utils/forumApi';

function Post({ posts }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState([]);
  const [likesCount, setLikesCount] = useState(0);
  const [hasLiked, setHasLiked] = useState(false);
  const [loading, setLoading] = useState(true);

  const post = posts.find(p => p.id === parseInt(id));

  // Load comments and likes
  useEffect(() => {
    if (!post) return;
    
    const loadPostData = async () => {
      setLoading(true);
      
      // Load comments
      const commentsResult = await getPostComments(post.id);
      if (commentsResult.success) {
        setComments(commentsResult.comments);
      }

      // Load likes count
      const likesResult = await getPostLikes(post.id);
      if (likesResult.success) {
        setLikesCount(likesResult.count);
      }

      // Check if user has liked
      if (user) {
        const likedResult = await hasUserLikedPost(post.id, user.id);
        if (likedResult.success) {
          setHasLiked(likedResult.liked);
        }
      }

      setLoading(false);
    };

    loadPostData();
  }, [post, user]);

  if (!post) {
    return (
      <div className="post-page with-padding">
        <div className="container">
          <div className="post-not-found">
            <h1>Post Not Found</h1>
            <p>The post you're looking for doesn't exist.</p>
            <button onClick={() => navigate('/forum')} className="btn btn-primary">
              Back to Forum
            </button>
          </div>
        </div>
      </div>
    );
  }

  const toggleLike = async () => {
    if (!user) {
      alert('Please sign in to like posts');
      return;
    }

    const result = await togglePostLike(post.id, user.id);
    if (result.success) {
      setHasLiked(result.liked);
      setLikesCount(prev => result.liked ? prev + 1 : prev - 1);
    }
  };

  const addComment = async () => {
    const text = commentText.trim();
    
    if (!user) {
      alert('Please sign in to comment');
      return;
    }

    if (!text) {
      alert('Please enter a comment');
      return;
    }

    const result = await addPostComment(post.id, user.id, text);
    if (result.success) {
      setComments(prev => [...prev, result.comment]);
      setCommentText('');
    } else {
      alert('Failed to post comment: ' + result.error);
    }
  };

  const sharePost = async (post) => {
    const shareData = {
      title: post.title,
      text: post.description,
      url: window.location.href
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        const success = await safeCopyToClipboard(window.location.href, 'post link');
        if (success) {
          alert('Link copied to clipboard!');
        }
      }
    } catch (err) {
      console.log('Error sharing:', err);
    }
  };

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
    <div className="post-page with-padding">
      <div className="container">
        <button onClick={() => navigate('/forum')} className="back-button">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 19l-7-7 7-7"/>
          </svg>
          Back to Forum
        </button>

        <article className="post-detail glass-card">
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

          <h1 className="post-detail-title">{post.title}</h1>
          
          {post.imageUrl && (
            <div className="post-detail-image">
              <img src={post.imageUrl} alt={post.title} />
            </div>
          )}

          <div className="post-detail-description">
            {post.description.split('\n').map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          {post.tags && post.tags.length > 0 && (
            <div className="post-tags">
              {post.tags.map((tag, index) => (
                <span key={index} className="post-tag">#{tag}</span>
              ))}
            </div>
          )}

          <div className="post-actions-section">
            <button 
              className={`action-btn ${hasLiked ? 'liked' : ''}`}
              onClick={toggleLike}
              aria-label="Like post"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill={hasLiked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
              </svg>
              <span>{likesCount}</span>
            </button>
            <button 
              className="action-btn"
              aria-label="Comments"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
              </svg>
              <span>{comments.length}</span>
            </button>
            <button 
              className="action-btn"
              onClick={() => sharePost(post)}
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

          <div className="comments-section">
            <h3 className="comments-title">
              Comments ({comments.length})
            </h3>

            {comments.length > 0 && (
              <div className="comments-list">
                {comments.map((comment) => (
                  <div key={comment.id} className="comment">
                    <div className="comment-header">
                      <div className="comment-avatar">
                        {comment.users?.profile_picture ? (
                          <img 
                            src={comment.users.profile_picture} 
                            alt={comment.users.username}
                            className="author-avatar-img"
                          />
                        ) : (
                          comment.users?.username?.charAt(0).toUpperCase() || '?'
                        )}
                      </div>
                      <div className="comment-info">
                        <span className="comment-author">@{comment.users?.username || 'Anonymous'}</span>
                        <span className="comment-time">{formatDate(comment.created_at)}</span>
                      </div>
                    </div>
                    <p className="comment-text">{comment.comment_text}</p>
                  </div>
                ))}
              </div>
            )}
            
            <div className="comment-form">
              {user ? (
                <div className="comment-input-wrapper">
                  <div className="current-user-indicator">
                    <div className="comment-avatar">
                      {user.profile_picture ? (
                        <img src={user.profile_picture} alt={user.username} className="author-avatar-img" />
                      ) : (
                        user.username?.charAt(0).toUpperCase() || '?'
                      )}
                    </div>
                    <span>@{user.username}</span>
                  </div>
                  <input
                    type="text"
                    placeholder="Write a comment..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        addComment();
                      }
                    }}
                    className="comment-input"
                  />
                  <button
                    onClick={addComment}
                    className="btn btn-primary comment-submit"
                  >
                    Post
                  </button>
                </div>
              ) : (
                <div className="comment-signin-prompt">
                  <p>Please sign in to comment</p>
                  <button onClick={() => navigate('/')} className="btn btn-primary">
                    Sign In
                  </button>
                </div>
              )}
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}

export default Post;

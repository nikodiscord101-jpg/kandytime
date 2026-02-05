import { supabase } from '../supabaseClient';

// Get all comments for a post
export async function getPostComments(postId) {
  try {
    const { data, error } = await supabase
      .from('post_comments')
      .select(`
        *,
        users (
          username,
          profile_picture
        )
      `)
      .eq('post_id', postId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return { success: true, comments: data || [] };
  } catch (error) {
    console.error('Error fetching comments:', error);
    return { success: false, error: error.message, comments: [] };
  }
}

// Add a comment to a post
export async function addPostComment(postId, userId, commentText) {
  try {
    const { data, error } = await supabase
      .from('post_comments')
      .insert({
        post_id: postId,
        user_id: userId,
        comment_text: commentText,
        created_at: new Date().toISOString()
      })
      .select(`
        *,
        users (
          username,
          profile_picture
        )
      `)
      .single();

    if (error) throw error;
    return { success: true, comment: data };
  } catch (error) {
    console.error('Error adding comment:', error);
    return { success: false, error: error.message };
  }
}

// Get like count for a post
export async function getPostLikes(postId) {
  try {
    const { count, error } = await supabase
      .from('user_post_likes')
      .select('*', { count: 'exact', head: true })
      .eq('post_id', postId);

    if (error) throw error;
    return { success: true, count: count || 0 };
  } catch (error) {
    console.error('Error fetching likes:', error);
    return { success: false, count: 0 };
  }
}

// Check if user has liked a post
export async function hasUserLikedPost(postId, userId) {
  try {
    const { data, error } = await supabase
      .from('user_post_likes')
      .select('id')
      .eq('post_id', postId)
      .eq('user_id', userId)
      .single();

    if (error && error.code !== 'PGRST116') throw error; // PGRST116 = no rows
    return { success: true, liked: !!data };
  } catch (error) {
    console.error('Error checking like status:', error);
    return { success: false, liked: false };
  }
}

// Toggle like on a post
export async function togglePostLike(postId, userId) {
  try {
    // Check if already liked
    const { data: existing, error: checkError } = await supabase
      .from('user_post_likes')
      .select('id')
      .eq('post_id', postId)
      .eq('user_id', userId)
      .single();

    if (checkError && checkError.code !== 'PGRST116') throw checkError;

    if (existing) {
      // Unlike
      const { error: deleteError } = await supabase
        .from('user_post_likes')
        .delete()
        .eq('post_id', postId)
        .eq('user_id', userId);

      if (deleteError) throw deleteError;
      return { success: true, liked: false };
    } else {
      // Like
      const { error: insertError } = await supabase
        .from('user_post_likes')
        .insert({
          post_id: postId,
          user_id: userId,
          created_at: new Date().toISOString()
        });

      if (insertError) throw insertError;
      return { success: true, liked: true };
    }
  } catch (error) {
    console.error('Error toggling like:', error);
    return { success: false, error: error.message };
  }
}

// Get comment count for a post
export async function getPostCommentCount(postId) {
  try {
    const { count, error } = await supabase
      .from('post_comments')
      .select('*', { count: 'exact', head: true })
      .eq('post_id', postId);

    if (error) throw error;
    return { success: true, count: count || 0 };
  } catch (error) {
    console.error('Error fetching comment count:', error);
    return { success: false, count: 0 };
  }
}

// Delete a comment (only by author)
export async function deleteComment(commentId, userId) {
  try {
    const { error } = await supabase
      .from('post_comments')
      .delete()
      .eq('id', commentId)
      .eq('user_id', userId);

    if (error) throw error;
    return { success: true };
  } catch (error) {
    console.error('Error deleting comment:', error);
    return { success: false, error: error.message };
  }
}

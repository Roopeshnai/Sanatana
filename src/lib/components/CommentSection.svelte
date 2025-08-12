<script>
  import { createEventDispatcher } from 'svelte';
  import Heart from 'lucide-svelte/icons/heart';
  import Reply from 'lucide-svelte/icons/reply';
  import { user } from '$lib/stores/supabaseAuth.js';
  
  export let comments = [];
  
  // Default user data if not logged in
  const defaultUser = {
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=32',
    name: 'Guest User'
  };
  
  $: currentUser = $user || defaultUser;
  
  const dispatch = createEventDispatcher();
  
  let newComment = '';
  let replyingTo = null;
  let replyText = '';
  
  function addComment() {
    if (newComment.trim()) {
      dispatch('addComment', {
        text: newComment.trim()
      });
      newComment = '';
    }
  }
  
  function startReply(commentId) {
    replyingTo = commentId;
    replyText = '';
  }
  
  function addReply(parentCommentId) {
    if (replyText.trim()) {
      dispatch('addReply', {
        parentId: parentCommentId,
        text: replyText.trim()
      });
      replyText = '';
      replyingTo = null;
    }
  }
  
  function cancelReply() {
    replyingTo = null;
    replyText = '';
  }
  
  function likeComment(commentId) {
    // Mock like functionality
    console.log('Liked comment:', commentId);
  }
  
  function handleKeydown(event, action, ...args) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      if (action === 'comment') {
        addComment();
      } else if (action === 'reply') {
        addReply(...args);
      }
    }
  }
</script>

<div class="p-4">
  <!-- Add Comment -->
  <div class="mb-4">
    <div class="flex items-start space-x-3">
      <img 
        src={currentUser.avatar} 
        alt={currentUser.name}
        class="w-8 h-8 rounded-full object-cover"
      />
      <div class="flex-1">
        <textarea
          bind:value={newComment}
          placeholder="Add a comment..."
          rows="2"
          class="w-full p-2 border border-gray-200 rounded-lg resize-none focus:outline-none focus:border-black transition-colors"
          on:keydown={(e) => handleKeydown(e, 'comment')}
        ></textarea>
        <div class="flex justify-end mt-2">
          <button 
            on:click={addComment}
            disabled={!newComment.trim()}
            class="btn-primary disabled:opacity-50 disabled:cursor-not-allowed text-sm px-3 py-1"
          >
            Comment
          </button>
        </div>
      </div>
    </div>
  </div>
  
  <!-- Comments List -->
  <div class="space-y-4">
    {#each comments as comment (comment.id)}
      <div class="border-l-2 border-gray-100 pl-4">
        <div class="flex items-start space-x-3">
          <img 
            src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=32"
            alt={comment.user}
            class="w-8 h-8 rounded-full object-cover"
          />
          <div class="flex-1">
            <div class="bg-gray-50 rounded-lg p-3">
              <div class="flex items-center justify-between mb-1">
                <span class="font-medium text-sm">{comment.user}</span>
                <span class="text-xs text-gray-500">2h ago</span>
              </div>
              <p class="text-sm text-gray-800">{comment.text}</p>
            </div>
            
            <!-- Comment Actions -->
            <div class="flex items-center space-x-4 mt-2">
              <button 
                on:click={() => likeComment(comment.id)}
                class="flex items-center space-x-1 text-gray-500 hover:text-red-500 transition-colors text-xs"
              >
                <Heart class="w-4 h-4" />
                <span>{comment.likes || 0}</span>
              </button>
              
              <button 
                on:click={() => startReply(comment.id)}
                class="flex items-center space-x-1 text-gray-500 hover:text-blue-500 transition-colors text-xs"
              >
                <Reply class="w-4 h-4" />
                <span>Reply</span>
              </button>
            </div>
            
            <!-- Reply Form -->
            {#if replyingTo === comment.id}
              <div class="mt-3 ml-4">
                <div class="flex items-start space-x-2">
                  <img 
                    src={currentUser.avatar} 
                    alt={currentUser.name}
                    class="w-6 h-6 rounded-full object-cover"
                  />
                  <div class="flex-1">
                    <textarea
                      bind:value={replyText}
                      placeholder="Write a reply..."
                      rows="2"
                      class="w-full p-2 border border-gray-200 rounded text-sm resize-none focus:outline-none focus:border-black transition-colors"
                      on:keydown={(e) => handleKeydown(e, 'reply', comment.id)}
                    ></textarea>
                    <div class="flex justify-end space-x-2 mt-2">
                      <button 
                        on:click={cancelReply}
                        class="btn-secondary text-xs px-2 py-1"
                      >
                        Cancel
                      </button>
                      <button 
                        on:click={() => addReply(comment.id)}
                        disabled={!replyText.trim()}
                        class="btn-primary disabled:opacity-50 disabled:cursor-not-allowed text-xs px-2 py-1"
                      >
                        Reply
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            {/if}
            
            <!-- Replies (if any) -->
            {#if comment.replies && comment.replies.length > 0}
              <div class="mt-3 ml-6 space-y-2">
                {#each comment.replies as reply (reply.id)}
                  <div class="flex items-start space-x-2">
                    <img 
                      src="https://images.unsplash.com/photo-1494790108755-2616b612b784?w=24"
                      alt={reply.user}
                      class="w-6 h-6 rounded-full object-cover"
                    />
                    <div class="flex-1">
                      <div class="bg-gray-50 rounded p-2">
                        <div class="flex items-center justify-between mb-1">
                          <span class="font-medium text-xs">{reply.user}</span>
                          <span class="text-xs text-gray-500">1h ago</span>
                        </div>
                        <p class="text-xs text-gray-800">{reply.text}</p>
                      </div>
                    </div>
                  </div>
                {/each}
              </div>
            {/if}
          </div>
        </div>
      </div>
    {/each}
  </div>
  
  {#if comments.length === 0}
    <div class="text-center py-8 text-gray-500">
      <p>No comments yet. Be the first to share your thoughts!</p>
    </div>
  {/if}
</div>

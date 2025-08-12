<script lang="ts">
  import Heart from "lucide-svelte/icons/heart";
  import MessageCircle from "lucide-svelte/icons/message-circle";
  import Share2 from "lucide-svelte/icons/share-2";
  import Bookmark from "lucide-svelte/icons/bookmark";
  import ThumbsDown from "lucide-svelte/icons/thumbs-down";
  import Trash2 from "lucide-svelte/icons/trash-2";
  import MoreVertical from "lucide-svelte/icons/more-vertical";
  import Eye from "lucide-svelte/icons/eye";
  import CommentSection from "./CommentSection.svelte";
  import { createEventDispatcher } from "svelte";

  export let content: {
    id: number | string;
    title?: string;
    name?: string;
    description?: string;
    artist?: string;
    date?: string;
    duration?: string;
    image?: string;
    video_url?: string;
    audio_url?: string;
    sanskrit?: string;
    transliteration?: string;
    meaning?: string;
    lyrics?: string;
    benefits?: string[];
    traditions?: string[];
    likes?: number;
    comments?: Array<{ id: number; user: string; text: string; likes: number }>;
  };
  export const type: string = "general"; // general, deity, mantra, bhajan, etc.
  export let canDelete: boolean = false; // Whether current user can delete this content

  const dispatch = createEventDispatcher();
  let isLiked = false;
  let isDisliked = false;
  let isSaved = false;
  let showComments = false;
  let showMenu = false;
  let isLoading = false;
  let errorMsg = "";
  let localLikes: number = content.likes || 0;
  let localComments: Array<{
    id: number;
    user: string;
    text: string;
    likes: number;
  }> = content.comments || [];

  async function toggleLike() {
    isLoading = true;
    errorMsg = "";
    try {
      const response = await fetch("/api/likes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: 1, // Mock user ID - replace with actual user ID from auth
          contentId: content.id,
        }),
      });
      const result = await response.json();
      if (result.success) {
        isLiked = result.data.liked;
        localLikes = result.data.likes;
        if (isDisliked) isDisliked = false;
      } else {
        errorMsg = result.error || "Failed to like.";
      }
    } catch (error) {
      errorMsg = "Error toggling like.";
      if (isLiked) {
        localLikes--;
        isLiked = false;
      } else {
        localLikes++;
        isLiked = true;
        if (isDisliked) isDisliked = false;
      }
    } finally {
      isLoading = false;
    }
  }

  function toggleDislike() {
    isDisliked = !isDisliked;
    // Remove like if it was liked
    if (isDisliked && isLiked) {
      localLikes--;
      isLiked = false;
    }
  }

  async function toggleSave() {
    isLoading = true;
    errorMsg = "";
    try {
      const response = await fetch("/api/bookmarks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: 1, // Mock user ID - replace with actual user ID from auth
          contentId: content.id,
        }),
      });
      const result = await response.json();
      if (result.success) {
        isSaved = result.message.includes("added");
      } else {
        errorMsg = result.error || "Failed to bookmark.";
      }
    } catch (error) {
      errorMsg = "Error toggling bookmark.";
      isSaved = !isSaved;
    } finally {
      isLoading = false;
    }
  }

  function toggleComments() {
    showComments = !showComments;
  }

  function shareContent() {
    const shareData = {
      title: content.title ?? content.name ?? "Untitled",
      text: content.description || `Check out this ${type} content`,
      url: window.location.href,
    };

    // Try to use native Web Share API if available
    if (navigator.share) {
      navigator.share(shareData).catch(() => {
        // Fallback if sharing fails
        copyToClipboard(shareData);
      });
    } else {
      // Fallback for browsers without Web Share API
      copyToClipboard(shareData);
    }
  }

  function copyToClipboard(shareData: {
    title: string;
    text: string;
    url: string;
  }): void {
    const textToCopy = `${shareData.title}\n${shareData.text}\n${shareData.url}`;

    if (navigator.clipboard) {
      navigator.clipboard
        .writeText(textToCopy)
        .then(() => {
          alert("Content details copied to clipboard! \ud83d\udccb");
        })
        .catch(() => {
          fallbackCopyToClipboard(textToCopy);
        });
    } else {
      fallbackCopyToClipboard(textToCopy);
    }
  }

  function fallbackCopyToClipboard(text: string): void {
    // Create temporary text area
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";
    textArea.style.opacity = "0";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();

    try {
      document.execCommand("copy");
      alert("Content details copied to clipboard! \ud83d\udccb");
    } catch (err) {
      alert("Unable to copy to clipboard. Please copy manually.");
    }

    document.body.removeChild(textArea);
  }

  function addComment(event: CustomEvent<{ text: string }>): void {
    const newComment = {
      id: Date.now(),
      user: "CurrentUser",
      text: event.detail.text,
      likes: 0,
    };
    localComments = [...localComments, newComment];
  }

  function deleteContent() {
    if (
      confirm(
        `Are you sure you want to delete "${content.title || content.name}"?`
      )
    ) {
      dispatch("delete", { id: content.id });
    }
  }

  function toggleMenu() {
    showMenu = !showMenu;
  }
  // ...existing code...
</script>

<div class="card">
  <!-- Header -->
  <div class="p-6 border-b border-gray-50">
    <div class="flex items-start justify-between">
      <div class="flex-1">
        <div class="flex items-center space-x-2 mb-2">
          <h3 class="font-bold text-xl text-gray-800 leading-tight">
            {content.title || content.name}
          </h3>
          {#if content.duration}
            <span
              class="bg-saffron/10 text-saffron text-xs px-2 py-1 rounded-full font-medium"
              >{content.duration}</span
            >
          {/if}
        </div>
        {#if content.description}
          <p class="text-gray-600 text-base mt-2 leading-relaxed">
            {content.description}
          </p>
        {/if}
        {#if content.artist}
          <div class="flex items-center space-x-1 mt-2">
            <span class="text-xs text-gray-400">By</span>
            <p class="text-saffron text-sm font-medium">{content.artist}</p>
          </div>
        {/if}
        {#if content.date}
          <div class="flex items-center space-x-1 mt-2">
            <span class="text-xs text-gray-400">Date:</span>
            <p class="text-dharma text-sm font-medium">{content.date}</p>
          </div>
        {/if}
      </div>

      <!-- Menu for delete option -->
      {#if canDelete}
        <div class="relative">
          <button
            on:click={toggleMenu}
            class="p-2 text-gray-400 hover:text-gray-600 transition-colors rounded-full hover:bg-gray-100"
          >
            <MoreVertical class="w-5 h-5" />
          </button>

          {#if showMenu}
            <div
              class="absolute right-0 top-10 bg-white rounded-lg shadow-lg border z-10 py-1 min-w-[120px]"
            >
              <button
                on:click={deleteContent}
                class="w-full px-4 py-2 text-left text-red-600 hover:bg-red-50 flex items-center space-x-2 text-sm"
              >
                <Trash2 class="w-4 h-4" />
                <span>Delete</span>
              </button>
            </div>
          {/if}
        </div>
      {/if}
    </div>
  </div>

  <!-- Content Body -->
  <div>
    {#if content.video_url}
      <video
        controls
        class="w-full h-64 object-cover"
        poster={content.image || "/fallback-video.jpg"}
      >
        <source src={content.video_url} type="video/mp4" />
        <source src={content.video_url} type="video/webm" />
        <source src={content.video_url} type="video/mov" />
        <track
          kind="captions"
          label="No captions"
          src="data:text/vtt;base64,"
          srclang="en"
          default
        />
        Your browser does not support the video tag.
      </video>
    {:else if content.audio_url}
      <div class="relative">
        {#if content.image}
          <img
            src={content.image}
            alt={content.name || content.title}
            class="w-full h-64 object-cover"
          />
        {:else}
          <div class="w-full h-64 flex items-center justify-center bg-gray-100">
            <span class="text-5xl text-gray-300">🎵</span>
          </div>
        {/if}
        <div class="absolute bottom-4 left-4 right-4">
          <audio controls class="w-full">
            <source src={content.audio_url} type="audio/mpeg" />
            <source src={content.audio_url} type="audio/wav" />
            <source src={content.audio_url} type="audio/ogg" />
            Your browser does not support the audio element.
          </audio>
        </div>
      </div>
    {:else if content.image}
      <img
        src={content.image}
        alt={content.name || content.title}
        class="w-full h-64 object-cover"
      />
    {:else}
      <div class="w-full h-64 flex items-center justify-center bg-gray-100">
        <span class="text-5xl text-gray-300">🖼️</span>
      </div>
    {/if}

    {#if content.sanskrit}
      <div class="p-6 bg-gradient-to-r from-orange-50 to-yellow-50">
        <p class="sanskrit text-lg text-center mb-3 leading-relaxed">
          {content.sanskrit}
        </p>
        <p class="text-sm text-gray-600 text-center italic mb-3">
          {content.transliteration}
        </p>
        {#if content.meaning}
          <p class="text-sm text-gray-700 mt-3 text-center leading-relaxed">
            {content.meaning}
          </p>
        {/if}
      </div>
    {/if}

    {#if content.lyrics}
      <div class="p-4">
        <p class="text-sm text-gray-700">{content.lyrics}</p>
      </div>
    {/if}

    {#if content.benefits}
      <div
        class="py-2 px-2 bg-gradient-to-r from-orange-50 via-yellow-50 to-saffron-50 rounded-lg"
      >
        <h4 class="font-semibold mb-1 text-saffron flex items-center gap-2">
          <svg
            class="w-4 h-4 text-black"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            viewBox="0 0 24 24"
            ><circle
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              stroke-width="2"
              fill="none"
            /><path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M8 12l2 2 4-4"
            /></svg
          >
          Benefits
        </h4>
        <ul class="grid grid-cols-2 gap-1 text-xs text-black">
          {#each content.benefits as benefit}
            <li
              class="flex items-center bg-yellow-50 rounded px-2 py-1 shadow-sm"
            >
              <svg
                class="w-3 h-3 text-saffron mr-1"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                viewBox="0 0 24 24"
                ><circle
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  stroke-width="2"
                  fill="none"
                /><path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M8 12l2 2 4-4"
                /></svg
              >
              <span class="truncate">{benefit}</span>
            </li>
          {/each}
        </ul>
      </div>
    {/if}

    {#if content.traditions}
      <div class="p-4">
        <h4 class="font-medium mb-2">Traditions:</h4>
        <div class="flex flex-wrap gap-2">
          {#each content.traditions as tradition}
            <span class="bg-saffron/10 text-saffron px-2 py-1 rounded text-sm"
              >{tradition}</span
            >
          {/each}
        </div>
      </div>
    {/if}
  </div>

  <!-- Actions -->
  <div class="p-4 border-t border-gray-100">
    <div class="flex items-center justify-between">
      <div class="flex items-center space-x-4">
        <button
          on:click={toggleLike}
          class="flex items-center space-x-1 transition-colors {isLiked
            ? 'text-red-500'
            : 'text-gray-500 hover:text-red-500'}"
          aria-label="Like"
          disabled={isLoading}
        >
          <Heart class="w-5 h-5 {isLiked ? 'fill-current' : ''}" />
          <span class="text-sm">{localLikes}</span>
        </button>

        <button
          on:click={toggleDislike}
          class="flex items-center space-x-1 transition-colors {isDisliked
            ? 'text-blue-500'
            : 'text-gray-500 hover:text-blue-500'}"
          aria-label="Dislike"
          disabled={isLoading}
        >
          <ThumbsDown class="w-5 h-5 {isDisliked ? 'fill-current' : ''}" />
        </button>

        <button
          on:click={toggleComments}
          class="flex items-center space-x-1 text-gray-500 hover:text-blue-500 transition-colors"
          aria-label="Show comments"
        >
          <MessageCircle class="w-5 h-5" />
          <span class="text-sm">{localComments.length}</span>
        </button>

        <button
          on:click={shareContent}
          class="flex items-center space-x-1 text-gray-500 hover:text-green-500 transition-colors"
          aria-label="Share"
        >
          <Share2 class="w-5 h-5" />
        </button>
      </div>

      <button
        on:click={toggleSave}
        class="transition-colors {isSaved
          ? 'text-yellow-500'
          : 'text-gray-500 hover:text-yellow-500'}"
        aria-label="Bookmark"
        disabled={isLoading}
      >
        <Bookmark class="w-5 h-5 {isSaved ? 'fill-current' : ''}" />
      </button>
    </div>
  </div>

  <!-- Comments Section -->
  {#if showComments}
    <div class="border-t border-gray-100">
      <CommentSection comments={localComments} on:addComment={addComment} />
    </div>
  {/if}

  <!-- Error Message -->
  {#if errorMsg}
    <div class="p-2 text-red-600 text-sm">{errorMsg}</div>
  {/if}

  <!-- Delete button for owners -->
  {#if canDelete}
    <button
      on:click={deleteContent}
      class="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center space-x-2"
      aria-label="Delete"
      disabled={isLoading}
    >
      <Trash2 class="w-4 h-4" />
      <span>Delete</span>
    </button>
  {/if}
</div>

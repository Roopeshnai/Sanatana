<script lang="ts">
  import { onMount } from "svelte";
  import {
    user,
    isAuthenticated,
    authService,
  } from "$lib/stores/supabaseAuth.js";
  import LogOut from "lucide-svelte/icons/log-out";
  import Calendar from "lucide-svelte/icons/calendar";
  import Heart from "lucide-svelte/icons/heart";
  import MessageCircle from "lucide-svelte/icons/message-circle";
  import Upload from "lucide-svelte/icons/upload";
  import User from "lucide-svelte/icons/user";
  import Bookmark from "lucide-svelte/icons/bookmark";

  export let data;

  type User = {
    id: number | string;
    name: string;
    email: string;
    avatar?: string;
    role?: string;
  };
  let currentUser: User | null = null;
  let authenticated = false;
  let recentContent = data.recentContent || [];
  let userBookmarks = data.bookmarks || [];
  let userStats = data.stats || {
    totalContent: 0,
    deities: 0,
    mantras: 0,
    bhajans: 0,
    meditations: 0,
    events: 0,
    bookmarks: 0,
  };

  // Subscribe to auth stores
  $: authenticated = $isAuthenticated;
  $: currentUser = $user;

  onMount(() => {
    authService.init();

    // Redirect to auth if not logged in
    if (!authenticated) {
      window.location.assign("/auth");
    }

    loadUserContent();
  });

  function loadUserContent() {
    if (!currentUser) return;

    // The stats are now loaded from the server
    // When user system is fully implemented, we can filter by user
    userStats = data.stats || userStats;
  }

  function handleLogout() {
    authService.signOut();
    window.location.assign("/auth");
  }

  // Watch for user changes
  $: if (currentUser) {
    loadUserContent();
  }
</script>

<div
  class="min-h-screen bg-gradient-to-br from-orange-100 via-white to-saffron/20 py-6"
>
  <!-- Hero Header -->
  <div
    class="bg-gradient-to-r from-saffron to-orange-500 rounded-2xl shadow-2xl p-6 mb-8 text-white max-w-lg mx-auto border border-orange-200"
  >
    <div
      class="flex flex-col md:flex-row items-center md:space-x-8 space-y-2 md:space-y-0"
    >
      {#if currentUser}
        <div class="relative mb-4 md:mb-0">
          <img
            src={currentUser.avatar}
            alt={currentUser.name}
            class="w-14 h-14 rounded-full border-4 border-white shadow-lg"
          />
          <div
            class="absolute -bottom-1 -right-1 bg-green-500 w-4 h-4 rounded-full border-2 border-white"
          ></div>
        </div>
        <div>
          <h1 class="text-2xl font-extrabold mb-1 drop-shadow">
            Welcome, {currentUser.name.split(" ")[0]}! 🙏
          </h1>
          <p class="text-orange-100 mb-0 text-base">{currentUser.email}</p>
          {#if currentUser.role === "admin"}
            <span
              class="bg-white/20 backdrop-blur-sm text-white text-sm px-3 py-1 rounded-full"
              >✨ Admin</span
            >
          {/if}
        </div>
      {/if}
    </div>
    <!-- Removed Om image and reduced quote size -->
    <div class="mt-2 text-base italic text-orange-100 text-center md:text-left">
      "Let your mind be as calm as the still waters of a sacred river."
    </div>
  </div>

  <!-- Stats Cards -->
  <div class="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
    <div
      class="bg-white rounded-2xl shadow-lg p-5 border-t-4 border-saffron hover:scale-105 transition-transform"
    >
      <div class="flex items-center">
        <div class="p-3 bg-saffron/10 rounded-lg">
          <Upload class="w-6 h-6 text-saffron" />
        </div>
        <div class="ml-4">
          <p class="text-xs font-medium text-gray-600">Total Content</p>
          <p class="text-lg font-bold text-gray-900">
            {userStats.totalContent}
          </p>
        </div>
      </div>
    </div>
    <div
      class="bg-white rounded-2xl shadow-lg p-5 border-t-4 border-red-400 hover:scale-105 transition-transform"
    >
      <div class="flex items-center">
        <div class="p-3 bg-red-100 rounded-lg">
          <Heart class="w-6 h-6 text-red-500" />
        </div>
        <div class="ml-4">
          <p class="text-xs font-medium text-gray-600">Deities</p>
          <p class="text-lg font-bold text-gray-900">{userStats.deities}</p>
        </div>
      </div>
    </div>
    <div
      class="bg-white rounded-2xl shadow-lg p-5 border-t-4 border-blue-400 hover:scale-105 transition-transform"
    >
      <div class="flex items-center">
        <div class="p-3 bg-blue-100 rounded-lg">
          <MessageCircle class="w-6 h-6 text-blue-500" />
        </div>
        <div class="ml-4">
          <p class="text-xs font-medium text-gray-600">Mantras</p>
          <p class="text-lg font-bold text-gray-900">{userStats.mantras}</p>
        </div>
      </div>
    </div>
    <div
      class="bg-white rounded-2xl shadow-lg p-5 border-t-4 border-purple-400 hover:scale-105 transition-transform"
    >
      <div class="flex items-center">
        <div class="p-3 bg-purple-100 rounded-lg">
          <Bookmark class="w-6 h-6 text-purple-500" />
        </div>
        <div class="ml-4">
          <p class="text-xs font-medium text-gray-600">My Bookmarks</p>
          <p class="text-lg font-bold text-gray-900">{userStats.bookmarks}</p>
        </div>
      </div>
    </div>
  </div>

  <!-- Navigation to Other Pages -->
  <div class="bg-white rounded-2xl shadow-lg p-6 mb-8">
    <h2 class="text-xl font-bold text-gray-800 mb-5 text-center tracking-wide">
      Quick Access
    </h2>
    <div class="grid grid-cols-2 md:grid-cols-4 gap-6">
      <a
        href="/festivals"
        class="flex flex-col items-center p-5 rounded-xl bg-orange-50 hover:bg-saffron/10 transition-all shadow group"
      >
        <Calendar
          class="w-9 h-9 text-saffron mb-2 group-hover:scale-110 transition-transform"
        />
        <span class="text-base font-semibold text-gray-700">Festivals</span>
      </a>
      <a
        href="/bhajans"
        class="flex flex-col items-center p-5 rounded-xl bg-orange-50 hover:bg-saffron/10 transition-all shadow group"
      >
        <span class="text-2xl mb-2 group-hover:scale-110 transition-transform"
          >🎵</span
        >
        <span class="text-base font-semibold text-gray-700">Bhajans</span>
      </a>
      <a
        href="/mantras"
        class="flex flex-col items-center p-5 rounded-xl bg-orange-50 hover:bg-saffron/10 transition-all shadow group"
      >
        <span class="text-2xl mb-2 group-hover:scale-110 transition-transform"
          >🕉️</span
        >
        <span class="text-base font-semibold text-gray-700">Mantras</span>
      </a>
      <a
        href="/deities"
        class="flex flex-col items-center p-5 rounded-xl bg-orange-50 hover:bg-saffron/10 transition-all shadow group"
      >
        <span class="text-2xl mb-2 group-hover:scale-110 transition-transform"
          >🙏</span
        >
        <span class="text-base font-semibold text-gray-700">Deities</span>
      </a>
    </div>
  </div>

  <!-- Content Grid -->
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
    <!-- Recent Content -->
    <div class="bg-white rounded-2xl shadow-lg p-6">
      <h2 class="text-xl font-bold text-gray-800 mb-4 flex items-center">
        <Upload class="w-6 h-6 mr-2 text-saffron" />
        Recent Content
      </h2>
      {#if recentContent.length > 0}
        <div class="space-y-4">
          {#each recentContent.slice(0, 5) as content}
            <div
              class="border border-gray-200 rounded-2xl p-4 hover:bg-orange-50 transition-all shadow-md"
            >
              <div class="flex items-center justify-between">
                <div class="flex-1">
                  <h3 class="font-semibold text-gray-800 text-lg">
                    {content.title || "Untitled"}
                  </h3>
                  <p class="text-sm text-gray-600 line-clamp-2">
                    {content.description?.substring(0, 80) ||
                      "No description"}...
                  </p>
                  <p class="text-xs text-gray-500 mt-1">
                    <span
                      class="bg-saffron/10 text-saffron px-2 py-1 rounded text-xs font-semibold"
                      >{content.type}</span
                    >
                    • Created: {new Date(
                      content.created_at || Date.now()
                    ).toLocaleDateString()}
                  </p>
                </div>
                <div
                  class="flex items-center space-x-3 text-sm text-gray-500 ml-4"
                >
                  <div class="flex items-center space-x-1">
                    <Heart class="w-4 h-4" />
                    <span>{content.likes || 0}</span>
                  </div>
                </div>
              </div>
            </div>
          {/each}
        </div>
      {:else}
        <div class="text-center py-8">
          <div class="text-4xl mb-3">📝</div>
          <h3 class="text-lg font-semibold text-gray-800 mb-2">
            No content yet
          </h3>
          <p class="text-gray-600 mb-4">
            Start exploring the spiritual content!
          </p>
          <a
            href="/festivals"
            class="inline-flex items-center px-5 py-2 bg-saffron text-white rounded-lg hover:bg-orange-600 transition-colors text-base font-semibold shadow"
          >
            <Upload class="w-5 h-5 mr-2" />
            Explore Content
          </a>
        </div>
      {/if}
    </div>

    <!-- My Bookmarks -->
    <div class="bg-white rounded-2xl shadow-lg p-6">
      <h2 class="text-xl font-bold text-gray-800 mb-4 flex items-center">
        <Bookmark class="w-6 h-6 mr-2 text-purple-500" />
        My Bookmarks
        <span
          class="ml-2 bg-purple-100 text-purple-600 text-base px-2 py-1 rounded-full"
          >{userStats.bookmarks}</span
        >
      </h2>
      {#if userBookmarks.length > 0}
        <div class="space-y-4">
          {#each userBookmarks as bookmark}
            <div
              class="border border-gray-200 rounded-2xl p-4 hover:bg-purple-50 transition-all shadow-md"
            >
              <div class="flex items-center justify-between">
                <div class="flex-1">
                  <h3 class="font-semibold text-gray-800 text-lg">
                    {bookmark.title ||
                      (bookmark.content && bookmark.content.title) ||
                      "Untitled"}
                  </h3>
                  <p class="text-sm text-gray-600 line-clamp-2">
                    {bookmark.description ||
                      (bookmark.content &&
                        bookmark.content.description &&
                        bookmark.content.description.substring(0, 80)) ||
                      "No description"}...
                  </p>
                  <p class="text-xs text-gray-500 mt-1">
                    <span
                      class="bg-purple-100 text-purple-600 px-2 py-1 rounded text-xs font-semibold"
                      >{bookmark.type ||
                        (bookmark.content && bookmark.content.type)}</span
                    >
                    • Bookmarked: {new Date(
                      bookmark.bookmarked_at || Date.now()
                    ).toLocaleDateString()}
                  </p>
                </div>
                <div
                  class="flex items-center space-x-3 text-sm text-gray-500 ml-4"
                >
                  <div class="flex items-center space-x-1">
                    <Heart class="w-4 h-4" />
                    <span>{bookmark.content.likes || 0}</span>
                  </div>
                  <Bookmark class="w-4 h-4 text-purple-500 fill-current" />
                </div>
              </div>
            </div>
          {/each}
        </div>
        {#if userStats.bookmarks > 5}
          <div class="mt-4 text-center">
            <button
              class="text-purple-600 hover:text-purple-700 text-base font-semibold"
            >
              View All {userStats.bookmarks} Bookmarks →
            </button>
          </div>
        {/if}
      {:else}
        <div class="text-center py-8">
          <div class="text-4xl mb-3">🔖</div>
          <h3 class="text-lg font-semibold text-gray-800 mb-2">
            No bookmarks yet
          </h3>
          <p class="text-gray-600 mb-4">Start bookmarking content you love!</p>
          <p class="text-base text-gray-500">
            Look for the bookmark icon on any content to save it here.
          </p>
        </div>
      {/if}
    </div>
  </div>
</div>

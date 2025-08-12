<script lang="ts">
  import { get } from "svelte/store";
  import type { ComponentType } from "svelte";
  import { user, authService } from "$lib/stores/auth.js";
  import UploadModal from "$lib/components/ui/UploadModal.svelte";
  import Search from "lucide-svelte/icons/search";
  import Upload from "lucide-svelte/icons/upload";
  import Play from "lucide-svelte/icons/play";
  import Pause from "lucide-svelte/icons/pause";
  import Bookmark from "lucide-svelte/icons/bookmark";
  import MessageCircle from "lucide-svelte/icons/message-circle";
  import Heart from "lucide-svelte/icons/heart";
  import Trash2 from "lucide-svelte/icons/trash-2";
  import User from "lucide-svelte/icons/user";
  import Music from "lucide-svelte/icons/music";

  export let data: {
    bhajans: Bhajan[];
  };

  type Bhajan = {
    id: number | string;
    type: string;
    title?: string;
    description?: string;
    image?: string;
    video_url?: string;
    audio_url?: string;
    likes?: number;
    views?: number;
    createdBy?: number;
    created_at?: string;
    duration?: string;
  };

  let bhajans: Bhajan[] = Array.isArray(data.bhajans) ? data.bhajans : [];
  let filteredBhajans: Bhajan[] = bhajans;
  let searchTerm: string = "";
  let sortBy: "popular" | "recent" | "title" = "popular";
  let currentlyPlaying: number | null = null;
  let showUploadModal: boolean = false;

  function handleSearch(): void {
    if (searchTerm.trim()) {
      filteredBhajans = bhajans.filter((bhajan) => {
        const title = bhajan.title || "";
        const description = bhajan.description || "";
        return (
          title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          description.toLowerCase().includes(searchTerm.toLowerCase())
        );
      });
    } else {
      filteredBhajans = bhajans;
    }
  }

  function sortBhajans(criteria: "popular" | "recent" | "title"): void {
    sortBy = criteria;
    switch (criteria) {
      case "popular":
        filteredBhajans.sort((a, b) => (b.likes ?? 0) - (a.likes ?? 0));
        break;
      case "recent":
        filteredBhajans.sort((a, b) => {
          const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
          const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
          return dateB - dateA;
        });
        break;
      case "title":
        filteredBhajans.sort((a, b) => (a.title ?? "").localeCompare(b.title ?? ""));
        break;
    }
    filteredBhajans = [...filteredBhajans];
  }

  function togglePlay(bhajanId: number): void {
    currentlyPlaying = currentlyPlaying === bhajanId ? null : bhajanId;
  }

  function handleUploadSubmit(event: CustomEvent) {
    const formData = event.detail;
    console.log("Bhajan upload submitted:", formData);

    if (formData && formData.fileUrl && formData.fileType === "audio") {
      // Construct a new Bhajan object with audio_url
      const newBhajan = {
        id: Date.now(), // Temporary ID, ideally should come from backend
        type: "bhajan",
        title: formData.title ?? "",
        description: formData.description ?? "",
        image: null,
        video_url: null,
        audio_url: formData.fileUrl,
        likes: 0,
        views: 0,
        createdBy: null,
        created_at: new Date().toISOString(),
        duration: null,
      };
      bhajans = [newBhajan, ...bhajans];
      filteredBhajans = [newBhajan, ...filteredBhajans];
    } else {
      console.warn(
        "Upload failed or was cancelled. Content not added to the bhajan list."
      );
    }
    showUploadModal = false;
  }

  async function handleDeleteBhajan(id: number | string) {
    if (!confirm("Are you sure you want to delete this bhajan?")) return;

    try {
      const response = await fetch(`/api/content/${id}`, { method: "DELETE" });
      const result = await response.json();

      if (result.success) {
        bhajans = bhajans.filter((b) => b.id !== id);
        filteredBhajans = filteredBhajans.filter((b) => b.id !== id);
        alert("✅ Bhajan deleted successfully.");
      } else {
        alert(`❌ Failed to delete bhajan: ${result.error || "Unknown error"}`);
      }
    } catch (error) {
      alert("❌ Error deleting bhajan.");
      console.error(error);
    }
  }

  // Initial sort
  sortBhajans("popular");
</script>

<div class="max-w-6xl mx-auto px-4 py-8">
  <!-- Header -->
  <div class="text-center mb-8">
    <h1 class="text-4xl font-bold text-gray-800 mb-4">Bhajans 🎵</h1>
    <p class="text-lg text-gray-600 mb-6">
      Listen to devotional songs and share your musical offerings
    </p>

    <!-- Upload Button -->
    <button on:click={() => (showUploadModal = true)} class="btn-primary mb-6">
      <Upload class="w-4 h-4 mr-2" />
      Share Bhajan
    </button>
  </div>

  <!-- Search and Filter Controls -->
  <div class="bg-white rounded-xl shadow-md p-6 mb-8">
    <div class="flex flex-col md:flex-row gap-4">
      <!-- Search -->
      <div class="flex-1 relative">
        <Search
          class="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
        />
        <input
          bind:value={searchTerm}
          on:input={handleSearch}
          type="text"
          placeholder="Search bhajans, artists, or deities..."
          class="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-black transition-colors"
        />
      </div>

      <!-- Sort Options -->
      <div class="flex gap-2">
        <button
          on:click={() => sortBhajans("popular")}
          class="px-4 py-2 rounded-lg transition-colors {sortBy === 'popular'
            ? 'bg-saffron text-white'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}"
        >
          Most Popular
        </button>
        <button
          on:click={() => sortBhajans("recent")}
          class="px-4 py-2 rounded-lg transition-colors {sortBy === 'recent'
            ? 'bg-saffron text-white'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}"
        >
          Recent
        </button>
        <button
          on:click={() => sortBhajans("title")}
          class="px-4 py-2 rounded-lg transition-colors {sortBy === 'title'
            ? 'bg-saffron text-white'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}"
        >
          Title
        </button>
      </div>
    </div>
  </div>

  <!-- Results Count -->
  <div class="mb-6">
    <p class="text-gray-600">
      Showing {filteredBhajans.length}
      {filteredBhajans.length === 1 ? "bhajan" : "bhajans"}
      {#if searchTerm}
        for "{searchTerm}"
      {/if}
    </p>
  </div>

  <!-- Bhajans List -->
  <div class="space-y-6">
    {#each filteredBhajans as bhajan}
      <div class="card overflow-hidden relative">
        <div class="p-6 pb-12">
          <div class="flex items-start justify-between mb-4">
            <div class="flex-1">
              <h3 class="text-xl font-semibold text-gray-800 mb-2">
                {bhajan.title ?? ""}
              </h3>
              <div class="flex items-center gap-2 mb-1">
                <span class="inline-flex items-center justify-center w-7 h-7 rounded-full bg-saffron/20">
                  <User class="w-5 h-5 text-saffron" />
                </span>
                <span class="text-gray-600">by You</span>
              </div>
              <p class="text-sm text-saffron">Dedicated to Divine</p>
            </div>
            <div class="flex items-center space-x-3">
              <span class="text-sm text-gray-500"
                >{bhajan.duration ?? "3:30"}</span
              >
              <button
                on:click={() => togglePlay(Number(bhajan.id))}
                class="p-3 bg-saffron text-white rounded-full hover:bg-orange-600 transition-colors"
                aria-label={currentlyPlaying === Number(bhajan.id)
                  ? "Pause"
                  : "Play"}
              >
                {#if currentlyPlaying === Number(bhajan.id)}
                  <Pause class="w-5 h-5" />
                {:else}
                  <Play class="w-5 h-5" />
                {/if}
              </button>
            </div>
          </div>
          {#if currentlyPlaying === Number(bhajan.id) && bhajan.audio_url}
            <div class="flex items-center gap-3 mt-2">
              <span class="inline-flex items-center justify-center w-10 h-10 rounded-full bg-saffron/10">
                <Music class="w-6 h-6 text-saffron" />
              </span>
              <audio
                src={bhajan.audio_url}
                controls
                autoplay
                class="w-full"
                on:ended={() => (currentlyPlaying = null)}
                aria-label="Audio player for {bhajan.title}"
              >
                Your browser does not support the audio element.
              </audio>
            </div>
          {/if}
        </div>
        <!-- Modern Action Bar with Icons -->
        <div
          class="absolute bottom-3 right-4 flex items-center gap-3 z-10 bg-white/90 rounded-full shadow px-3 py-2"
        >
          <button
            class="hover:text-saffron focus:text-saffron transition-colors duration-150"
            aria-label="Bookmark this bhajan"
            tabindex="0"
          >
            <Bookmark class="w-5 h-5" />
          </button>
          <button
            class="hover:text-saffron focus:text-saffron transition-colors duration-150"
            aria-label="Reply to this bhajan"
            tabindex="0"
          >
            <MessageCircle class="w-5 h-5" />
          </button>
          <button
            class="hover:text-saffron focus:text-saffron transition-colors duration-150"
            aria-label="Like this bhajan"
            tabindex="0"
          >
            <Heart class="w-5 h-5" />
          </button>
          {#if authService.canDeleteContent(bhajan.createdBy, get(user))}
            <button
              class="hover:text-red-600 focus:text-red-600 transition-colors duration-150"
              aria-label="Delete this bhajan"
              tabindex="0"
              on:click={() => handleDeleteBhajan(bhajan.id)}
            >
              <Trash2 class="w-5 h-5" />
            </button>
          {/if}
        </div>
      </div>
    {/each}
  </div>

  {#if filteredBhajans.length === 0}
    <div class="text-center py-16">
      <div class="flex flex-col items-center mb-6">
        <span class="inline-flex items-center justify-center w-20 h-20 rounded-full bg-saffron/10 mb-2">
          <Music class="w-12 h-12 text-saffron" />
        </span>
        <h3 class="text-2xl font-semibold text-gray-800 mb-2">No bhajans found</h3>
        <p class="text-gray-600 mb-6">
          Try adjusting your search terms or explore all bhajans
        </p>
        <button
          on:click={() => {
            searchTerm = "";
            handleSearch();
          }}
          class="btn-primary"
        >
          Show All Bhajans
        </button>
      </div>
    </div>
  {/if}
</div>

<!-- Upload Modal -->
<UploadModal
  bind:isOpen={showUploadModal}
  contentType="bhajan"
  on:submit={handleUploadSubmit}
/>

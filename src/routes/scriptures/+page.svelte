<script lang="ts">
  import ContentCard from "$lib/components/ContentCard.svelte";
  import UploadModal from "$lib/components/ui/UploadModal.svelte";
  import Search from "lucide-svelte/icons/search";
  import Upload from "lucide-svelte/icons/upload";
  import { user } from "$lib/stores/auth.js";
  import { authService } from "$lib/stores/auth.js";
  import { get } from "svelte/store";

  export let data;

  let searchTerm = "";
  let scriptures: Scripture[] = Array.isArray(data.scriptures)
    ? (data.scriptures as unknown as Scripture[])
    : [];
  let filteredScriptures: Scripture[] = Array.isArray(scriptures)
    ? (scriptures as unknown as Scripture[])
    : [];
  let showUploadModal = false;
  let currentlyPlaying: number | null = null;
  let sortBy: "popular" | "recent" | "title" = "popular";
  function togglePlay(scriptureId: number): void {
    if (currentlyPlaying === scriptureId) {
      currentlyPlaying = null;
    } else {
      currentlyPlaying = scriptureId;
    }
  }

  function sortScriptures(criteria: "popular" | "recent" | "title"): void {
    sortBy = criteria;
    switch (criteria) {
      case "popular":
        filteredScriptures = [...filteredScriptures].sort(
          (a, b) => (b.likes ?? 0) - (a.likes ?? 0)
        );
        break;
      case "recent":
        filteredScriptures = [...filteredScriptures].sort((a, b) => {
          const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
          const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
          return dateB - dateA;
        });
        break;
      case "title":
        filteredScriptures = [...filteredScriptures].sort((a, b) => {
          const titleA = a.title || "";
          const titleB = b.title || "";
          return titleA.localeCompare(titleB);
        });
        break;
    }
  }

  // Fix type for scriptures
  interface Scripture {
    id: number | string;
    type: string;
    title?: string;
    name?: string;
    description?: string;
    image?: string;
    audio_url?: string;
    video_url?: string;
    duration?: string;
    sanskrit?: string;
    transliteration?: string;
    meaning?: string;
    benefits?: string[];
    traditions?: string[];
    likes?: number;
    views?: number;
    createdBy?: number;
    created_at?: string;
    comments?: Array<{ id: number; user: string; text: string; likes: number }>;
  }

  function handleSearch(): void {
    if (searchTerm.trim()) {
      filteredScriptures = scriptures.filter((scripture) => {
        const title = scripture.title || "";
        const description = scripture.description || "";
        return (
          title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          description.toLowerCase().includes(searchTerm.toLowerCase())
        );
      });
    } else {
      filteredScriptures = scriptures;
    }
  }

  async function handleUploadSubmit(event: any) {
    const formData = event.detail;
    console.log("Scripture upload submitted:", formData);

    try {
      // Prepare data for API
      const requestData = {
        title: formData.title,
        description: formData.description,
        contentType: "scripture",
        tags: formData.tags,
        audioUrl: formData.fileType === "audio" ? formData.fileUrl : null, 
        imageUrl: formData.fileType === "image" ? formData.fileUrl : null, 
      };

      // Call API to save to database
      const response = await fetch("/api/content", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestData),
      });

      const result = await response.json();

      if (result.success) {
        // Create the new scripture object to add to the UI
        const newScripture = {
          id: result.data.id,
          title: formData.title,
          description: formData.description,
          content: formData.description,
          type: "scripture",
          image: result.data.image,
          likes: 0,
          views: 0,
          created_at: new Date().toISOString(),
          language: "Sanskrit",
          category: "Vedas",
        };

        // Add to the beginning of the scriptures array
        scriptures = [newScripture, ...scriptures];
        filteredScriptures = [newScripture, ...filteredScriptures];

        alert(
          `✅ SUCCESS! Scripture "${formData.title}" has been saved and added to the list! 📜`
        );
      } else {
        alert(`❌ Error: ${result.error}`);
      }
    } catch (error) {
      console.error("Error saving scripture:", error);
      alert("❌ Failed to save scripture. Please try again.");
    }

    // Close modal
    showUploadModal = false;
  }

  // Handle delete event from ContentCard
  async function handleDeleteScripture(id: number | string) {
    if (
      !confirm(
        "Are you sure you want to delete this scripture? This action cannot be undone."
      )
    )
      return;
    try {
      const response = await fetch(`/api/content/${id}`, { method: "DELETE" });
      const result = await response.json();
      if (result.success) {
        scriptures = scriptures.filter((s) => s.id !== id);
        filteredScriptures = filteredScriptures.filter((s) => s.id !== id);
        alert("✅ Scripture deleted successfully.");
      } else {
        alert(
          "❌ Failed to delete scripture: " + (result.error || "Unknown error")
        );
      }
    } catch (error) {
      alert("❌ Error deleting scripture.");
      console.error(error);
    }
  }
</script>

<div class="max-w-6xl mx-auto px-4 py-8">
  <!-- Header -->
  <div class="text-center mb-8">
    <h1 class="text-4xl font-bold text-gray-800 mb-4">Scriptures 📜</h1>
    <p class="text-lg text-gray-600 mb-6">
      Explore sacred texts that form the foundation of spiritual knowledge.
    </p>

    <!-- Upload Button -->
    <button on:click={() => (showUploadModal = true)} class="btn-primary mb-6">
      <Upload class="w-4 h-4 mr-2" />
      Share Scripture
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
          placeholder="Search scriptures, verses, or wisdom..."
          class="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-black transition-colors"
        />
      </div>
      <!-- Sort Options -->
      <div class="flex gap-2">
        <button
          on:click={() => {
            sortBy = "popular";
            sortScriptures("popular");
          }}
          class="px-4 py-2 rounded-lg transition-colors {sortBy === 'popular'
            ? 'bg-saffron text-white'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}"
        >
          Most Popular
        </button>
        <button
          on:click={() => {
            sortBy = "recent";
            sortScriptures("recent");
          }}
          class="px-4 py-2 rounded-lg transition-colors {sortBy === 'recent'
            ? 'bg-saffron text-white'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}"
        >
          Recent
        </button>
        <button
          on:click={() => {
            sortBy = "title";
            sortScriptures("title");
          }}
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
      Showing {filteredScriptures.length}
      {filteredScriptures.length === 1 ? "scripture" : "scriptures"}
      {#if searchTerm}
        for "{searchTerm}"
      {/if}
    </p>
  </div>

  <!-- Scriptures List -->
  <div class="space-y-8">
    {#each filteredScriptures as scripture}
      <div class="card overflow-hidden relative">
        <div class="p-6 pb-12">
          <div class="flex items-start justify-between mb-4">
            <div class="flex-1">
              <h3 class="text-xl font-semibold text-gray-800 mb-2">
                {scripture.title ?? ""}
              </h3>
              <p class="text-gray-600 mb-1">{scripture.description ?? ""}</p>
            </div>
            <div class="flex items-center space-x-3">
              <button
                on:click={() => togglePlay(Number(scripture.id))}
                class="p-3 bg-saffron text-white rounded-full hover:bg-orange-600 transition-colors"
                aria-label={currentlyPlaying === Number(scripture.id)
                  ? "Pause"
                  : "Play"}
              >
                {#if currentlyPlaying === Number(scripture.id)}
                  <svg
                    class="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    viewBox="0 0 24 24"
                    ><rect x="6" y="4" width="4" height="16" /><rect
                      x="14"
                      y="4"
                      width="4"
                      height="16"
                    /></svg
                  >
                {:else}
                  <svg
                    class="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    viewBox="0 0 24 24"
                    ><polygon points="5,3 19,12 5,21 5,3" /></svg
                  >
                {/if}
              </button>
            </div>
          </div>
          {#if currentlyPlaying === Number(scripture.id) && scripture.audio_url}
            <audio
              src={scripture.audio_url}
              controls
              autoplay
              class="w-full mt-2"
              on:ended={() => (currentlyPlaying = null)}
            >
              Your browser does not support the audio element.
            </audio>
          {/if}
        </div>
        <ContentCard
          content={scripture}
          canDelete={authService.canDeleteContent(
            scripture.createdBy,
            get(user)
          )}
          on:delete={(e) => handleDeleteScripture(e.detail.id)}
        />
      </div>
    {/each}
  </div>

  {#if filteredScriptures.length === 0}
    <div class="text-center py-12">
      <div class="text-6xl mb-4">📜</div>
      <h3 class="text-xl font-semibold text-gray-800 mb-2">
        No scriptures found
      </h3>
      <p class="text-gray-600 mb-6">
        Try adjusting your search terms or explore all scriptures
      </p>
      <button
        on:click={() => {
          searchTerm = "";
          handleSearch();
        }}
        class="btn-primary"
      >
        Show All Scriptures
      </button>
    </div>
  {/if}

  <!-- Upload Modal -->
  <UploadModal
    bind:isOpen={showUploadModal}
    contentType="scripture"
    on:submit={handleUploadSubmit}
  />
</div>

<!-- Upload Modal -->
<UploadModal
  bind:isOpen={showUploadModal}
  contentType="scripture"
  on:submit={handleUploadSubmit}
/>

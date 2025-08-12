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
  let personalities: Personality[] = Array.isArray(data.personalities)
    ? (data.personalities as unknown as Personality[])
    : [];
  let filteredPersonalities: Personality[] = Array.isArray(personalities)
    ? (personalities as unknown as Personality[])
    : [];
  let showUploadModal = false;
  let currentlyPlaying: number | null = null;
  let sortBy: "popular" | "recent" | "title" = "popular";
  function togglePlay(personalityId: number): void {
    if (currentlyPlaying === personalityId) {
      currentlyPlaying = null;
    } else {
      currentlyPlaying = personalityId;
    }
  }

  // Fix type for personalities
  interface Personality {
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
      filteredPersonalities = personalities.filter((personality) => {
        const title = personality.title || "";
        const description = personality.description || "";
        return (
          title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          description.toLowerCase().includes(searchTerm.toLowerCase())
        );
      });
    } else {
      filteredPersonalities = personalities;
    }
  }

  async function handleUploadSubmit(event: any) {
    const formData = event.detail;
    console.log("Personality upload submitted:", formData);

    try {
      // Prepare data for API
      const requestData = {
        title: formData.title,
        description: formData.description,
        contentType: "personality",
        tags: formData.tags,
        hasFile: !!formData.file,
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
        // Create the new personality object to add to the UI
        const newPersonality = {
          id: result.data.id,
          title: formData.title,
          description: formData.description,
          content: formData.description,
          type: "personality",
          image: result.data.image, // Use the image from the API response
          likes: 0,
          views: 0,
          created_at: new Date().toISOString(),
          tags: formData.tags,
        };

        // Add to the beginning of the personalities array
        personalities = [newPersonality, ...personalities];
        filteredPersonalities = [newPersonality, ...filteredPersonalities];

        alert(
          `✅ SUCCESS! Personality "${formData.title}" has been saved and added to the list! 🌟`
        );
      } else {
        alert(`❌ Error: ${result.error}`);
      }
    } catch (error) {
      console.error("Error saving personality:", error);
      alert("❌ Failed to save personality. Please try again.");
    }

    // Close modal
    showUploadModal = false;
  }

  // Handle delete event from ContentCard
  async function handleDeletePersonality(id: number | string) {
    if (
      !confirm(
        "Are you sure you want to delete this personality? This action cannot be undone."
      )
    )
      return;
    try {
      const response = await fetch(`/api/content/${id}`, { method: "DELETE" });
      const result = await response.json();
      if (result.success) {
        personalities = personalities.filter((p) => p.id !== id);
        filteredPersonalities = filteredPersonalities.filter(
          (p) => p.id !== id
        );
        alert("✅ Personality deleted successfully.");
      } else {
        alert(
          "❌ Failed to delete personality: " +
            (result.error || "Unknown error")
        );
      }
    } catch (error) {
      alert("❌ Error deleting personality.");
      console.error(error);
    }
  }
</script>

<div class="max-w-6xl mx-auto px-4 py-8">
  <div class="text-center mb-8">
    <h1 class="text-4xl font-bold text-gray-800 mb-4">Personalities 🌟</h1>
    <p class="text-lg text-gray-600 mb-6">
      Learn about key figures who shaped spiritual paths.
    </p>

    <button on:click={() => (showUploadModal = true)} class="btn-primary mb-6">
      <Upload class="w-4 h-4 mr-2" />
      Share Personality
    </button>
  </div>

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
          placeholder="Search personalities, stories, or wisdom..."
          class="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-black transition-colors"
        />
      </div>
      <!-- Sort Options -->
      <div class="flex gap-2">
        <button
          on:click={() => {
            sortBy = 'popular';
            filteredPersonalities = [...filteredPersonalities].sort((a, b) => (b.likes ?? 0) - (a.likes ?? 0));
          }}
          class="px-4 py-2 rounded-lg transition-colors {sortBy === 'popular' ? 'bg-saffron text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}"
        >
          Most Popular
        </button>
        <button
          on:click={() => {
            sortBy = 'recent';
            filteredPersonalities = [...filteredPersonalities].sort((a, b) => {
              const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
              const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
              return dateB - dateA;
            });
          }}
          class="px-4 py-2 rounded-lg transition-colors {sortBy === 'recent' ? 'bg-saffron text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}"
        >
          Recent
        </button>
        <button
          on:click={() => {
            sortBy = 'title';
            filteredPersonalities = [...filteredPersonalities].sort((a, b) => {
              const titleA = a.title || "";
              const titleB = b.title || "";
              return titleA.localeCompare(titleB);
            });
          }}
          class="px-4 py-2 rounded-lg transition-colors {sortBy === 'title' ? 'bg-saffron text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}"
        >
          Title
        </button>
      </div>
    </div>
  </div>

  <!-- Results Count -->
  <div class="mb-6">
    <p class="text-gray-600">
      Showing {filteredPersonalities.length}
      {filteredPersonalities.length === 1 ? "personality" : "personalities"}
      {#if searchTerm}
        for "{searchTerm}"
      {/if}
    </p>
  </div>

  <!-- Personalities List -->
  <div class="space-y-8">
    {#each filteredPersonalities as personality}
      <div class="card overflow-hidden relative">
        <div class="p-6 pb-12">
          <div class="flex items-start justify-between mb-4">
            <div class="flex-1">
              <h3 class="text-xl font-semibold text-gray-800 mb-2">
                {personality.title ?? ""}
              </h3>
              <p class="text-gray-600 mb-1">{personality.description ?? ""}</p>
            </div>
            <div class="flex items-center space-x-3">
              <button
                on:click={() => togglePlay(Number(personality.id))}
                class="p-3 bg-saffron text-white rounded-full hover:bg-orange-600 transition-colors"
                aria-label={currentlyPlaying === Number(personality.id)
                  ? "Pause"
                  : "Play"}
              >
                {#if currentlyPlaying === Number(personality.id)}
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
          {#if currentlyPlaying === Number(personality.id) && personality.audio_url}
            <audio
              src={personality.audio_url}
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
          content={personality}
          canDelete={authService.canDeleteContent(
            personality.createdBy,
            get(user)
          )}
          on:delete={(e) => handleDeletePersonality(e.detail.id)}
        />
      </div>
    {/each}
  </div>

  {#if filteredPersonalities.length === 0}
    <div class="text-center py-12">
      <div class="text-6xl mb-4">🌟</div>
      <h3 class="text-xl font-semibold text-gray-800 mb-2">
        No personalities found
      </h3>
      <p class="text-gray-600 mb-6">
        Try adjusting your search terms or explore all personalities
      </p>
      <button
        on:click={() => {
          searchTerm = "";
          handleSearch();
        }}
        class="btn-primary"
      >
        Show All Personalities
      </button>
    </div>
  {/if}

  <!-- Upload Modal -->
  <UploadModal
    bind:isOpen={showUploadModal}
    contentType="personality"
    on:submit={handleUploadSubmit}
  />
</div>

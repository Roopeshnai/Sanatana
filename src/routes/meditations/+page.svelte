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
  let meditations: Meditation[] = Array.isArray(data.meditations)
    ? (data.meditations as unknown as Meditation[])
    : [];
  let filteredMeditations: Meditation[] = Array.isArray(meditations)
    ? (meditations as unknown as Meditation[])
    : [];
  let sortBy = "popular";
  let showUploadModal = false;
  let currentlyPlaying: number | null = null;
  function togglePlay(meditationId: number): void {
    if (currentlyPlaying === meditationId) {
      currentlyPlaying = null;
    } else {
      currentlyPlaying = meditationId;
    }
  }

  // Fix type for meditations
  interface Meditation {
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
      filteredMeditations = meditations.filter((meditation) => {
        const title = meditation.title || "";
        const description = meditation.description || "";
        return (
          title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          description.toLowerCase().includes(searchTerm.toLowerCase())
        );
      });
    } else {
      filteredMeditations = meditations;
    }
  }

  // Remove all references to meditation.metadata and use fallback values instead
  function sortMeditations(criteria: string) {
    sortBy = criteria;
    switch (criteria) {
      case "duration":
        filteredMeditations = [...filteredMeditations].sort((a, b) => {
          const aDuration = a.duration || "10:00";
          const bDuration = b.duration || "10:00";
          return aDuration.localeCompare(bDuration);
        });
        break;
      case "difficulty":
        const difficultyOrder: Record<string, number> = {
          Beginner: 0,
          Intermediate: 1,
          Advanced: 2,
        };
        filteredMeditations = [...filteredMeditations].sort((a, b) => {
          const aDiff = (a as any).difficulty || "Beginner";
          const bDiff = (b as any).difficulty || "Beginner";
          return (difficultyOrder[aDiff] ?? 0) - (difficultyOrder[bDiff] ?? 0);
        });
        break;
      default:
        filteredMeditations = meditations;
    }
  }

  function handleUploadSubmit(event: CustomEvent) {
    const newContent = event.detail;
    console.log("Meditation upload submitted:", newContent);

    // Prepare the data for the API, ensuring audio_url is set for meditations
    const requestData = {
      title: newContent.title,
      description: newContent.description,
      contentType: "meditation",
      tags: newContent.tags,
      audioUrl: newContent.fileType === "audio" ? newContent.fileUrl : null,
      image: newContent.fileType === "image" ? newContent.fileUrl : null,
      videoUrl: newContent.fileType === "video" ? newContent.fileUrl : null,
      duration: newContent.duration || "10 mins",
    };

    // Save to database via API
    fetch("/api/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requestData),
    })
      .then((response) => response.json())
      .then((result) => {
        if (result.success) {
          // Add the new meditation to the UI with correct audio_url
          const meditation = {
            ...result.data,
            audio_url:
              result.data.audio_url ||
              (newContent.fileType === "audio" ? newContent.fileUrl : null),
            image:
              result.data.image ||
              (newContent.fileType === "image" ? newContent.fileUrl : null),
            video_url:
              result.data.video_url ||
              (newContent.fileType === "video" ? newContent.fileUrl : null),
            duration: newContent.duration || "10 mins",
            type: "meditation",
          };
          meditations = [meditation, ...meditations];
          filteredMeditations = [meditation, ...filteredMeditations];
          showUploadModal = false;
        } else {
          alert(`❌ Error: ${result.error}`);
          showUploadModal = false;
        }
      })
      .catch((error) => {
        console.error("Error saving meditation:", error);
        alert("❌ Failed to save meditation. Please try again.");
        showUploadModal = false;
      });
  }

  // Handle delete event from ContentCard
  async function handleDeleteMeditation(id: number | string) {
    if (
      !confirm(
        "Are you sure you want to delete this meditation? This action cannot be undone."
      )
    )
      return;
    try {
      const response = await fetch(`/api/content/${id}`, { method: "DELETE" });
      const result = await response.json();
      if (result.success) {
        meditations = meditations.filter((m) => m.id !== id);
        filteredMeditations = filteredMeditations.filter((m) => m.id !== id);
        alert("✅ Meditation deleted successfully.");
      } else {
        alert(
          "❌ Failed to delete meditation: " + (result.error || "Unknown error")
        );
      }
    } catch (error) {
      alert("❌ Error deleting meditation.");
      console.error(error);
    }
  }

  // Initialize with popular sort
  sortMeditations("popular");
</script>

<div class="max-w-6xl mx-auto px-4 py-8">
  <!-- Header -->
  <div class="text-center mb-8">
    <h1 class="text-3xl font-bold text-gray-800 mb-4">Meditations 🧘‍♀️</h1>
    <p class="text-lg text-gray-600 mb-6">
      Find inner peace through guided meditations and mindfulness practices
    </p>

    <!-- Upload Button -->
    <button on:click={() => (showUploadModal = true)} class="btn-primary mb-6">
      <Upload class="w-4 h-4 mr-2" />
      Share Meditation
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
          placeholder="Search meditations..."
          class="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-black transition-colors"
        />
      </div>

      <!-- Sort Options -->
      <div class="flex gap-2">
        <button
          on:click={() => sortMeditations("popular")}
          class="px-4 py-2 rounded-lg transition-colors {sortBy === 'popular'
            ? 'bg-saffron text-white'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}"
        >
          Popular
        </button>
        <button
          on:click={() => sortMeditations("duration")}
          class="px-4 py-2 rounded-lg transition-colors {sortBy === 'duration'
            ? 'bg-saffron text-white'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}"
        >
          Duration
        </button>
        <button
          on:click={() => sortMeditations("difficulty")}
          class="px-4 py-2 rounded-lg transition-colors {sortBy === 'difficulty'
            ? 'bg-saffron text-white'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}"
        >
          Difficulty
        </button>
      </div>
    </div>
  </div>

  <!-- Meditations List -->
  <div class="space-y-8">
    {#each filteredMeditations as meditation}
      <div class="card overflow-hidden relative">
        <div class="p-6 pb-12">
          <div class="flex items-start justify-between mb-4">
            <div class="flex-1">
              <h3 class="text-xl font-semibold text-gray-800 mb-2">
                {meditation.title ?? ""}
              </h3>
              <p class="text-gray-600 mb-1">{meditation.description ?? ""}</p>
            </div>
            <div class="flex items-center space-x-3">
              <button
                on:click={() => togglePlay(Number(meditation.id))}
                class="p-3 bg-saffron text-white rounded-full hover:bg-orange-600 transition-colors"
                aria-label={currentlyPlaying === Number(meditation.id)
                  ? "Pause"
                  : "Play"}
              >
                {#if currentlyPlaying === Number(meditation.id)}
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
          {#if currentlyPlaying === Number(meditation.id) && meditation.audio_url}
            <audio
              src={meditation.audio_url}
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
          content={meditation}
          canDelete={authService.canDeleteContent(
            meditation.createdBy,
            get(user)
          )}
          on:delete={(e) => handleDeleteMeditation(e.detail.id)}
          type="meditation"
        />
      </div>
    {/each}
  </div>

  {#if filteredMeditations.length === 0}
    <div class="text-center py-12">
      <div class="text-6xl mb-4">🧘‍♀️</div>
      <h3 class="text-xl font-semibold text-gray-800 mb-2">
        No meditations found
      </h3>
      <p class="text-gray-600 mb-6">
        Try adjusting your search terms or explore all meditations
      </p>
      <button
        on:click={() => {
          searchTerm = "";
          filteredMeditations = meditations;
        }}
        class="btn-primary"
      >
        Show All Meditations
      </button>
    </div>
  {/if}
</div>

<!-- Upload Modal -->
<UploadModal
  bind:isOpen={showUploadModal}
  contentType="meditation"
  on:submit={handleUploadSubmit}
/>

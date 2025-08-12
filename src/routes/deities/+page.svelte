<script lang="ts">
  import ContentCard from "$lib/components/ContentCard.svelte";
  import { user, authService } from "$lib/stores/auth.js";
  import { get } from "svelte/store";
  import UploadModal from "$lib/components/ui/UploadModal.svelte";
  import Search from "lucide-svelte/icons/search";
  import Filter from "lucide-svelte/icons/filter";
  import Upload from "lucide-svelte/icons/upload";

  interface Deity {
    id: number | string;
    type: string;
    title?: string;
    description?: string;
    image?: string;
    video_url?: string;
    audio_url?: string;
    likes?: number;
    views?: number;
    created_at?: string;
    significance?: string;
    duration?: string;
    sanskrit?: string;
    transliteration?: string;
    benefits?: string[];
    createdBy?: number;
    comments?: Array<{ id: number; user: string; text: string; likes: number }>;
  }
  export let data: { deities: Deity[] };

  let deities: Deity[] = Array.isArray(data.deities)
    ? (data.deities as unknown as Deity[])
    : [];
  let filteredDeities: Deity[] = Array.isArray(deities)
    ? (deities as unknown as Deity[])
    : [];
  let searchTerm: string = "";
  let sortBy: "popular" | "recent" | "name" = "popular";
  let showUploadModal: boolean = false;
  let currentlyPlaying: number | null = null;
  function togglePlay(deityId: number): void {
    if (currentlyPlaying === deityId) {
      currentlyPlaying = null;
    } else {
      currentlyPlaying = deityId;
    }
  }

  function handleSearch(): void {
    if (searchTerm.trim()) {
      filteredDeities = data.deities.filter((deity: Deity) => {
        const title = deity.title || "";
        const description = deity.description || "";
        return (
          title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          description.toLowerCase().includes(searchTerm.toLowerCase())
        );
      });
    } else {
      filteredDeities = data.deities;
    }
  }

  function sortDeities(criteria: "popular" | "recent" | "name"): void {
    sortBy = criteria;
    switch (criteria) {
      case "popular":
        filteredDeities = [...filteredDeities].sort(
          (a, b) => (a.likes ?? 0) - (b.likes ?? 0)
        );
        break;
      case "recent":
        filteredDeities = [...filteredDeities].sort((a, b) => {
          const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
          const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
          return dateB - dateA;
        });
        break;
      case "name":
        filteredDeities = [...filteredDeities].sort((a, b) => {
          const titleA = a.title || "";
          const titleB = b.title || "";
          return titleA.localeCompare(titleB);
        });
        break;
    }
  }

  async function handleUploadSubmit(event: any) {
    const formData = event.detail;
    console.log("Deity upload submitted:", formData);

    try {
      // Use the fileUrl provided by the UploadModal (already uploaded to Supabase)
      const fileUrl = formData.fileUrl || null;

      // Prepare data for API
      const requestData = {
        title: formData.title,
        description: formData.description,
        contentType: "deity",
        tags: formData.tags,
        audio_url: formData.fileType === "audio" ? fileUrl : null,
        image: formData.fileType === "image" ? fileUrl : null,
        video_url: formData.fileType === "video" ? fileUrl : null,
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
        // Create the new deity object to add to the UI
        const newDeity: Deity = {
          id: result.data.id,
          title: formData.title || "",
          description: formData.description || "",
          type: "deity",
          image:
            fileUrl && formData.fileType === "image"
              ? fileUrl
              : "/images/deities/default-deity.jpg",
          video_url: fileUrl && formData.fileType === "video" ? fileUrl : null,
          audio_url: fileUrl && formData.fileType === "audio" ? fileUrl : null,
          likes: 0,
          views: 0,
          created_at: new Date().toISOString(),
          significance: formData.description,
          duration: "",
          sanskrit: "",
          transliteration: "",
          benefits: [],
          createdBy: (get(user) as any)?.id,
          comments: [],
        };

        // Add to the beginning of the deities array
        filteredDeities = [newDeity, ...filteredDeities];
        data.deities = [newDeity, ...data.deities];

        alert(
          `✅ SUCCESS! Deity content "${formData.title}" has been saved and added to the list! 🕉️`
        );
      } else {
        alert(`❌ Error: ${result.error}`);
      }
    } catch (error) {
      console.error("Error saving deity content:", error);
      alert("❌ Failed to save deity content. Please try again.");
    }

    // Close modal
    showUploadModal = false;
  }

  // Handle delete event from ContentCard
  async function handleDeleteDeity(id: number | string) {
    if (
      !confirm(
        "Are you sure you want to delete this deity? This action cannot be undone."
      )
    )
      return;
    try {
      const response = await fetch(`/api/content/${id}`, { method: "DELETE" });
      const result = await response.json();
      if (result.success) {
        deities = deities.filter((d) => d.id !== id);
        filteredDeities = filteredDeities.filter((d) => d.id !== id);
        alert("✅ Deity deleted successfully.");
      } else {
        alert(
          "❌ Failed to delete deity: " + (result.error || "Unknown error")
        );
      }
    } catch (error) {
      alert("❌ Error deleting deity.");
      console.error(error);
    }
  }

  // Initialize with popular sort
  sortDeities("popular");
</script>

<div class="max-w-7xl mx-auto px-4 py-6">
  <!-- Header -->
  <div class="text-center mb-8">
    <div class="flex justify-center items-center space-x-3 mb-6">
      <h1 class="text-4xl font-bold text-gray-800">Sacred Deities</h1>
      <div
        class="w-12 h-12 sacred-gradient rounded-full flex items-center justify-center shadow-lg"
      >
        <span class="text-white text-2xl sanskrit">🕉️</span>
      </div>
    </div>
    <p class="text-lg text-gray-800 mb-6 max-w-2xl mx-auto leading-relaxed">
      Explore the divine through images, stories, and wisdom shared by the
      community.
    </p>
    <button on:click={() => (showUploadModal = true)} class="btn-primary mb-6">
      <Upload class="w-5 h-5 mr-2" />
      Share Deity Content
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
          placeholder="Search deities..."
          class="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-black transition-colors"
        />
      </div>

      <!-- Sort Options -->
      <div class="flex gap-2">
        <button
          on:click={() => sortDeities("popular")}
          class="px-4 py-2 rounded-lg transition-colors {sortBy === 'popular'
            ? 'bg-saffron text-white'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}"
        >
          Most Popular
        </button>
        <button
          on:click={() => sortDeities("recent")}
          class="px-4 py-2 rounded-lg transition-colors {sortBy === 'recent'
            ? 'bg-saffron text-white'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}"
        >
          Recent
        </button>
        <button
          on:click={() => sortDeities("name")}
          class="px-4 py-2 rounded-lg transition-colors {sortBy === 'name'
            ? 'bg-saffron text-white'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}"
        >
          Name
        </button>
      </div>
    </div>
  </div>

  <!-- Results Count -->
  <div class="mb-6">
    <p class="text-gray-600">
      Showing {filteredDeities.length}
      {filteredDeities.length === 1 ? "deity" : "deities"}
      {#if searchTerm}
        for "{searchTerm}"
      {/if}
    </p>
  </div>

  <!-- Deities Grid -->
  <div class="space-y-8">
    {#each filteredDeities as deity}
      <div class="card overflow-hidden relative">
        <div class="p-6 pb-12">
          <div class="flex items-start justify-between mb-4">
            <div class="flex-1">
              <h3 class="text-xl font-semibold text-gray-800 mb-2">
                {deity.title ?? ""}
              </h3>
              <p class="text-gray-600 mb-1">{deity.significance ?? ""}</p>
            </div>
            <div class="flex items-center space-x-3">
              <button
                on:click={() => togglePlay(Number(deity.id))}
                class="p-3 bg-saffron text-white rounded-full hover:bg-orange-600 transition-colors"
                aria-label={currentlyPlaying === Number(deity.id)
                  ? "Pause"
                  : "Play"}
              >
                {#if currentlyPlaying === Number(deity.id)}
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
          {#if currentlyPlaying === Number(deity.id) && deity.audio_url}
            <audio
              src={deity.audio_url}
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
          content={deity as Deity}
          type="deity"
          canDelete={authService.canDeleteContent(deity.createdBy, get(user))}
          on:delete={(e) => handleDeleteDeity(e.detail.id)}
        />
      </div>
    {/each}
  </div>

  {#if filteredDeities.length === 0}
    <div class="text-center py-12">
      <div class="text-6xl mb-4">🔍</div>
      <h3 class="text-xl font-semibold text-gray-800 mb-2">No deities found</h3>
      <p class="text-gray-600 mb-6">
        Try adjusting your search terms or explore all deities
      </p>
      <button
        on:click={() => {
          searchTerm = "";
          handleSearch();
        }}
        class="btn-primary"
      >
        Show All Deities
      </button>
    </div>
  {/if}
</div>

<!-- Upload Modal -->
<UploadModal
  bind:isOpen={showUploadModal}
  contentType="deity"
  on:submit={handleUploadSubmit}
/>

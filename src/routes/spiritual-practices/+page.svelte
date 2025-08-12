<script lang="ts">
  import UploadModal from "$lib/components/ui/UploadModal.svelte";
  import Search from "lucide-svelte/icons/search";
  import Upload from "lucide-svelte/icons/upload";

  export let data;

  let practices = Array.isArray(data.practices) ? data.practices : [];
  let filteredPractices = Array.isArray(practices) ? practices : [];
  let showUploadModal = false;
  let searchTerm = "";
  let sortBy: "popular" | "recent" | "title" = "popular";

  async function handleUploadSubmit(event: CustomEvent<any>) {
    const formData = event.detail;
    console.log("Spiritual practice upload submitted:", formData);

    try {
      // Prepare data for API
      const requestData = {
        title: formData.title,
        description: formData.description,
        contentType: "practice",
        tags: formData.tags,
        audio_url: formData.fileType === "audio" ? formData.fileUrl : null, 
        imageUrl: formData.fileType === "image" ? formData.fileUrl : null, 
        video_url: formData.fileType === "video" ? formData.fileUrl : null,
        duration: formData.duration || "15 mins",
        sanskrit: null,
        transliteration: null,
        meaning: null,
        benefits: null,
        traditions: null,
        likes: 0,
        views: 0,
        created_at: new Date().toISOString(),
        difficulty: "Beginner",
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
        // Create the new spiritual practice object to add to the UI
        const newPractice = {
          id: result.data.id,
          type: "practice",
          title: formData.title ?? null,
          description: formData.description ?? null,
          image: result.data.image ?? null,
          audio_url: requestData.audio_url,
          video_url: null,
          duration: requestData.duration,
          sanskrit: null,
          transliteration: null,
          meaning: null,
          benefits: null,
          traditions: null,
          likes: 0,
          views: 0,
          created_at: new Date(),
          difficulty: "Beginner",
          created_by: null,
        };

        // Add to the beginning of the practices array
        practices = [newPractice, ...practices];
        filteredPractices = [newPractice, ...filteredPractices];

        alert(
          `✅ SUCCESS! Spiritual Practice "${formData.title}" has been saved and added to the list! 🧿`
        );
      } else {
        alert(`❌ Error: ${result.error}`);
      }
    } catch (error) {
      console.error("Error saving spiritual practice:", error);
      alert("❌ Failed to save spiritual practice. Please try again.");
    }

    // Close modal
    showUploadModal = false;
  }
</script>

<div class="max-w-6xl mx-auto px-4 py-8">
  <div class="text-center mb-8">
    <h1 class="text-4xl font-bold text-gray-800 mb-4">
      Spiritual Practices 🕯️
    </h1>
    <p class="text-lg text-gray-600 mb-6">
      Deepen your spiritual journey with these practices.
    </p>

    <button on:click={() => (showUploadModal = true)} class="btn-primary mb-6">
      <Upload class="w-4 h-4 mr-2" />
      Share Practice
    </button>
  </div>

  <!-- Search Bar & Sort Options (side by side) -->
  <div class="bg-white rounded-xl shadow-md p-6 mb-8">
    <div class="flex flex-col md:flex-row gap-4">
      <div class="flex-1 relative">
        <Search
          class="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
        />
        <input
          value={searchTerm}
          on:input={(e) => {
            const target = e.target;
            if (target && "value" in target) {
              const value =
                typeof target.value === "string" ? target.value : "";
              searchTerm = value;
              filteredPractices = practices.filter((practice) => {
                const title = practice.title || "";
                const description = practice.description || "";
                return (
                  title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  description.toLowerCase().includes(searchTerm.toLowerCase())
                );
              });
            }
          }}
          type="text"
          placeholder="Search spiritual practices..."
          class="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-black transition-colors"
        />
      </div>
      <!-- Sort Options -->
      <div class="flex gap-2 items-center">
        <button
          on:click={() => {
            sortBy = "popular";
            filteredPractices = [...filteredPractices].sort(
              (a, b) => (b.likes ?? 0) - (a.likes ?? 0)
            );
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
            filteredPractices = [...filteredPractices].sort((a, b) => {
              const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
              const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
              return dateB - dateA;
            });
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
            filteredPractices = [...filteredPractices].sort((a, b) => {
              const titleA = a.title || "";
              const titleB = b.title || "";
              return titleA.localeCompare(titleB);
            });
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
      Showing {filteredPractices.length}
      {filteredPractices.length === 1 ? "practice" : "practices"}
      {#if searchTerm}
        for "{searchTerm}"
      {/if}
    </p>
  </div>

  <!-- Close main container div before empty state -->
</div>

{#if filteredPractices.length === 0}
  <div class="text-center py-12">
    <div class="text-6xl mb-4">🕯️</div>
    <h3 class="text-xl font-semibold text-gray-800 mb-2">No practices found</h3>
    <p class="text-gray-600 mb-6">
      Try adjusting your search terms or explore all practices
    </p>
    <button
      on:click={() => {
        searchTerm = "";
        filteredPractices = practices;
      }}
      class="btn-primary"
    >
      Show All Practices
    </button>
  </div>
{/if}

<!-- Upload Modal -->
<UploadModal
  bind:isOpen={showUploadModal}
  contentType="practice"
  on:submit={handleUploadSubmit}
/>

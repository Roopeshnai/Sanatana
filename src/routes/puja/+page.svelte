<script>
  import UploadModal from "$lib/components/ui/UploadModal.svelte";
  import Search from "lucide-svelte/icons/search";
  import Upload from "lucide-svelte/icons/upload";

  export let data;

  let pujaGuides = data.pujaGuides || [];
  let filteredPujaGuides = Array.isArray(pujaGuides) ? pujaGuides : [];
  let showUploadModal = false;
  let searchTerm = "";
  let sortBy = "popular";

  function handleSearch() {
    if (searchTerm.trim()) {
      filteredPujaGuides = pujaGuides.filter((guide) => {
        const title = guide.title || "";
        const description = guide.description || "";
        return (
          title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          description.toLowerCase().includes(searchTerm.toLowerCase())
        );
      });
    } else {
      filteredPujaGuides = pujaGuides;
    }
  }

  /**
   * @param {CustomEvent<any>} event
   */
  async function handleUploadSubmit(event) {
    const formData = event.detail;
    console.log("Puja guide upload submitted:", formData);

    try {
      // Prepare data for API
      const requestData = {
        title: formData.title,
        description: formData.description,
        contentType: "puja",
        tags: formData.tags,
        duration: "30 minutes", // Default duration for puja guides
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
        // Create the new puja guide object to add to the UI
        const newPuja = {
          id: result.data.id,
          type: "puja",
          title: formData.title ?? null,
          description: formData.description ?? null,
          image: result.data.image ?? null,
          audio_url: null,
          video_url: null,
          duration: "30 minutes",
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

        // Add to the beginning of the puja guides array
        pujaGuides = [newPuja, ...pujaGuides];
        filteredPujaGuides = [newPuja, ...filteredPujaGuides];

        alert(
          `✅ SUCCESS! Puja Guide "${formData.title}" has been saved and added to the list! 🪔`
        );
      } else {
        alert(`❌ Error: ${result.error}`);
      }
    } catch (error) {
      console.error("Error saving puja guide:", error);
      alert("❌ Failed to save puja guide. Please try again.");
    }

    // Close modal
    showUploadModal = false;
  }
</script>

<div class="max-w-6xl mx-auto px-4 py-8">
  <div class="text-center mb-8">
    <h1 class="text-4xl font-bold text-gray-800 mb-4">Puja Guides 🪔</h1>
    <p class="text-lg text-gray-600 mb-6">
      Learn how to perform various Puja rituals with these step-by-step guides.
    </p>

    <button on:click={() => (showUploadModal = true)} class="btn-primary mb-6">
      <Upload class="w-4 h-4 mr-2" />
      Share Puja Guide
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
          bind:value={searchTerm}
          on:input={handleSearch}
          type="text"
          placeholder="Search puja guides..."
          class="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-black transition-colors"
        />
      </div>
      <!-- Sort Options -->
      <div class="flex gap-2 items-center">
        <button
          on:click={() => {
            sortBy = "popular";
            filteredPujaGuides = [...filteredPujaGuides].sort(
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
          class="px-4 py-2 rounded-lg transition-colors {sortBy === 'recent'
            ? 'bg-saffron text-white'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}"
        >
          Most Recent
        </button>
      </div>
    </div>
  </div>

  {#each filteredPujaGuides as guide}
    <div class="card">
      <div class="p-6 flex items-center space-x-4">
        <img
          src={guide.image ||
            "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400"}
          alt={guide.title}
          class="w-20 h-20 object-cover rounded-lg shadow"
        />
        <div class="flex-1">
          <h3 class="text-xl font-semibold mb-2">{guide.title}</h3>
          <p class="text-sm text-gray-600">
            {guide.description || "Puja guide description"}
          </p>
          <p class="text-sm text-saffron mt-2">
            Duration: {guide.duration || "30 minutes"}
          </p>
        </div>
      </div>
      <div class="p-4 bg-gray-50 flex items-center justify-between">
        <div class="text-saffron">❤️ {guide.likes || 0} Likes</div>
        <button class="text-sm text-saffron hover:underline"
          >Read More</button
        >
      </div>
    </div>
  {/each}
</div>

<!-- Upload Modal -->
<UploadModal
  bind:isOpen={showUploadModal}
  contentType="puja"
  on:submit={handleUploadSubmit}
/>

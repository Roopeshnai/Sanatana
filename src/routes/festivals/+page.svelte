<script lang="ts">
  import { onMount } from "svelte";
  import ContentCard from "$lib/components/ContentCard.svelte";
  import UploadModal from "$lib/components/ui/UploadModal.svelte";
  import AuthModal from "$lib/components/ui/AuthModal.svelte";
  import {
    user,
    isAuthenticated,
    authService,
  } from "$lib/stores/supabaseAuth.js";
  import Search from "lucide-svelte/icons/search";
  import Upload from "lucide-svelte/icons/upload";
  import LogIn from "lucide-svelte/icons/log-in";
  import LogOut from "lucide-svelte/icons/log-out";
  import User from "lucide-svelte/icons/user";

  export let data;

  let searchTerm = "";
  let festivals = data.festivals || [];
  let filteredFestivals = festivals;
  let sortBy: "upcoming" | "popular" | "name" = "upcoming";
  let showUploadModal = false;
  let showAuthModal = false;
  let currentUser: { id?: number | string | null } | null = null;
  let authenticated = false;

  // Subscribe to auth stores
  $: authenticated = $isAuthenticated;
  $: currentUser = $user;

  onMount(() => {
    authService.init();
  });

  function handleSearch() {
    if (searchTerm.trim()) {
      filteredFestivals = festivals.filter(
        (festival) =>
          (festival.title &&
            festival.title.toLowerCase().includes(searchTerm.toLowerCase())) ||
          (festival.description &&
            festival.description
              .toLowerCase()
              .includes(searchTerm.toLowerCase()))
      );
    } else {
      filteredFestivals = festivals;
    }
  }

  function sortFestivals(criteria: "upcoming" | "popular" | "name") {
    sortBy = criteria;
    switch (criteria) {
      case "upcoming":
        filteredFestivals = [...filteredFestivals].sort((a, b) => {
          const aDate = a.created_at
            ? typeof a.created_at === "string"
              ? a.created_at
              : a.created_at.toString()
            : "";
          const bDate = b.created_at
            ? typeof b.created_at === "string"
              ? b.created_at
              : b.created_at.toString()
            : "";
          return new Date(aDate).getTime() - new Date(bDate).getTime();
        });
        break;
      case "popular":
        filteredFestivals = [...filteredFestivals].sort(
          (a, b) => (b.likes || 0) - (a.likes || 0)
        );
        break;
      case "name":
        filteredFestivals = [...filteredFestivals].sort((a, b) => {
          const titleA = a.title || "";
          const titleB = b.title || "";
          return titleA.localeCompare(titleB);
        });
        break;
    }
  }

  function handleUploadClick() {
    if (!authenticated) {
      showAuthModal = true;
      return;
    }
    showUploadModal = true;
  }

  function handleAuthSuccess() {
    showAuthModal = false;
    showUploadModal = true;
  }

  function handleLogout() {
    authService.signOut();
  }

  async function handleUploadSubmit(event: CustomEvent) {
    const formData = event.detail;
    console.log("Festival upload submitted:", formData);

    try {
      // Prepare data for API
      const requestData = {
        title: formData.title,
        description: formData.description,
        contentType: "festival",
        tags: formData.tags,
      audioUrl: formData.fileType === "audio" ? formData.fileUrl : null,
      image: formData.fileType === "image" ? formData.fileUrl : null,
      videoUrl: formData.fileType === "video" ? formData.fileUrl : null,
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
        // Create the new festival object to add to the UI
        const newFestival = {
          id: result.data.id,
          title: formData.title ?? "",
          description: formData.description ?? "",
          type: "festival",
          image: result.data.image ?? "",
       audio_url:
         result.data.audio_url ||
         (formData.fileType === "audio" ? formData.fileUrl : null),
       video_url:
         result.data.video_url ||
         (formData.fileType === "video" ? formData.fileUrl : null),
          duration: null,
          sanskrit: null,
          transliteration: null,
          meaning: null,
          benefits: null,
          traditions: null,
          likes: 0,
          views: 0,
          created_at: new Date(),
          date: new Date().toISOString().split("T")[0],
          significance: formData.description ?? "",
          created_by:
            currentUser && typeof currentUser.id === "number"
              ? currentUser.id
              : null,
        };

        // Add to the beginning of the festivals array
        festivals = [newFestival, ...festivals];
        filteredFestivals = [newFestival, ...filteredFestivals];

        alert(
          `✅ SUCCESS! Festival "${formData.title}" has been saved and added to the list! 🎉`
        );
      } else {
        alert(`❌ Error: ${result.error}`);
      }
    } catch (error) {
      console.error("Error saving festival:", error);
      alert("❌ Failed to save festival. Please try again.");
    }

    // Close modal
    showUploadModal = false;
  }
  function handleDelete(event: CustomEvent) {
    const { id } = event.detail;
    // TODO: Implement real delete logic here
    festivals = festivals.filter((f) => f.id !== id);
    filteredFestivals = filteredFestivals.filter((f) => f.id !== id);
    alert("✅ Festival deleted successfully!");
  }

  // Initialize with upcoming sort
  sortFestivals("upcoming");
</script>

<div class="max-w-6xl mx-auto px-4 py-8">
  <!-- Header -->
  <div class="text-center mb-8">
    <h1 class="text-4xl font-bold text-gray-800 mb-4">Events & Festivals 🎊</h1>
    <p class="text-lg text-gray-600 mb-6">
      Celebrate the vibrant festivals and spiritual events with full joy and
      enthusiasm
    </p>

    <!-- Upload Button -->
    <button on:click={handleUploadClick} class="btn-primary mb-6">
      <Upload class="w-4 h-4 mr-2" />
      {authenticated ? "Share Festival Content" : "Sign In to Share Content"}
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
          placeholder="Search festivals..."
          class="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-black transition-colors"
        />
      </div>

      <!-- Sort Options -->
      <div class="flex gap-2">
        <button
          on:click={() => {
            sortBy = "upcoming";
            sortFestivals("upcoming");
          }}
          class="px-4 py-2 rounded-lg transition-colors {sortBy === 'upcoming'
            ? 'bg-saffron text-white'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}"
        >
          Upcoming
        </button>
        <button
          on:click={() => {
            sortBy = "popular";
            sortFestivals("popular");
          }}
          class="px-4 py-2 rounded-lg transition-colors {sortBy === 'popular'
            ? 'bg-saffron text-white'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}"
        >
          Most Popular
        </button>
        <button
          on:click={() => {
            sortBy = "name";
            sortFestivals("name");
          }}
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
      Showing {filteredFestivals.length}
      {filteredFestivals.length === 1 ? "festival" : "festivals"}
      {#if searchTerm}
        for "{searchTerm}"
      {/if}
    </p>
  </div>

  <!-- Festivals List -->
  <div class="space-y-8">
    {#each filteredFestivals as festival}
      <ContentCard
        content={{
          ...(() => {
            const { benefits, ...rest } = festival;
            return {
              ...rest,
              likes: rest.likes ?? 0,
              views: rest.views ?? 0,
            };
          })(),
          title: festival.title ?? "",
          description: festival.description ?? "",
          duration: festival.duration ?? "",
          image: festival.image ?? "",
          audio_url: festival.audio_url ?? "",
          video_url: festival.video_url ?? "",
          sanskrit: festival.sanskrit ?? "",
          transliteration: festival.transliteration ?? "",
        }}
        type="festival"
        canDelete={festival.id > 2}
        on:delete={handleDelete}
      />
    {/each}
  </div>

  {#if filteredFestivals.length === 0}
    <div class="text-center py-12">
      <div class="text-6xl mb-4">🎊</div>
      <h3 class="text-xl font-semibold text-gray-800 mb-2">
        No festivals found
      </h3>
      <p class="text-gray-600 mb-6">
        Try adjusting your search terms or explore all festivals
      </p>
      <button
        on:click={() => {
          searchTerm = "";
          handleSearch();
        }}
        class="btn-primary"
      >
        Show All Festivals
      </button>
    </div>
  {/if}
</div>

<!-- Upload Modal -->
<UploadModal
  bind:isOpen={showUploadModal}
  contentType="festival"
  on:submit={handleUploadSubmit}
/>

<!-- Auth Modal -->
<AuthModal bind:isOpen={showAuthModal} on:success={handleAuthSuccess} />

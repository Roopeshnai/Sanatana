<script lang="ts">
  import { onMount } from "svelte";
  import ContentCard from "$lib/components/ContentCard.svelte";
  import { get } from "svelte/store";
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
  import Music from "lucide-svelte/icons/music";
  import type { Mantra, UploadFormData } from "$lib/types";
  import type { PageData } from "./$types";

  export let data: PageData;

  let searchTerm: string = "";
  let mantras: Mantra[] = Array.isArray(data.mantras)
    ? (data.mantras as unknown as Mantra[]).map((m) => ({
        ...m,
        meaning: m.meaning ?? "",
        audioUrl: Array.isArray(m.audioUrl)
          ? m.audioUrl
          : typeof m.audioUrl === "string" && m.audioUrl
            ? [m.audioUrl]
            : [],
        comments: m.comments ?? [],
        benefits: Array.isArray(m.benefits) ? m.benefits : [],
        createdAt: m.createdAt ?? "",
        createdBy: m.createdBy ?? undefined,
        sanskrit: m.sanskrit ?? "",
        transliteration: m.transliteration ?? "",
      }))
    : [];
  let filteredMantras: Mantra[] = mantras as Mantra[];
  let sortBy: "popular" | "recent" | "title" = "popular";
  let showUploadModal: boolean = false;
  let currentlyPlaying: number | null = null;
  function togglePlay(mantraId: number): void {
    if (currentlyPlaying === mantraId) {
      currentlyPlaying = null;
    } else {
      currentlyPlaying = mantraId;
    }
  }

  function handleSearch(): void {
    if (searchTerm.trim()) {
      filteredMantras = mantras.filter((mantra) => {
        const title = mantra.title || "";
        const description = mantra.description || "";
        const benefits = Array.isArray(mantra.benefits)
          ? mantra.benefits.join(" ")
          : "";
        return (
          title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          benefits.toLowerCase().includes(searchTerm.toLowerCase())
        );
      });
    } else {
      filteredMantras = mantras;
    }
  }

  function sortMantras(criteria: "popular" | "recent" | "title"): void {
    sortBy = criteria;
    switch (criteria) {
      case "popular":
        filteredMantras = [...filteredMantras].sort(
          (a, b) => (a.likes ?? 0) - (b.likes ?? 0)
        );
        break;
      case "recent":
        filteredMantras = [...filteredMantras].sort((a, b) => {
          const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return dateB - dateA;
        });
        break;
      case "title":
        filteredMantras = [...filteredMantras].sort((a, b) => {
          const titleA = a.title || "";
          const titleB = b.title || "";
          return titleA.localeCompare(titleB);
        });
        break;
    }
  }

  // The duplicate handleUploadSubmit function has been removed.

  // Initialize with popular sort
  sortMantras("popular");
  // ...existing code...

  async function handleUploadSubmit(event: any) {
    const formData = event.detail;
    console.log("Mantra upload submitted:", formData);

    const requestData = {
      title: formData.title,
      description: formData.description,
      contentType: "mantra",
      tags: formData.tags,
      audioUrl: formData.fileType === "audio" ? formData.fileUrl : null,
      image: formData.fileType === "image" ? formData.fileUrl : null,
      videoUrl: formData.fileType === "video" ? formData.fileUrl : null,
    };

    fetch("/api/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requestData),
    })
      .then((response) => response.json())
      .then((result) => {
        if (result.success) {
          const mantra = {
            ...result.data,
            audio_url:
              result.data.audio_url ||
              (formData.fileType === "audio" ? formData.fileUrl : null),
            image:
              result.data.image ||
              (formData.fileType === "image" ? formData.fileUrl : null),
            video_url:
              result.data.video_url ||
              (formData.fileType === "video" ? formData.fileUrl : null),
            type: "mantra",
          };
          mantras = [mantra, ...mantras];
          filteredMantras = [mantra, ...filteredMantras];
          showUploadModal = false;
          alert(`✅ SUCCESS! Mantra "${formData.title}" has been saved and added to the list! 📿`);
        } else {
          alert(`❌ Error: ${result.error}`);
          showUploadModal = false;
        }
      })
      .catch((error) => {
        console.error("Error saving mantra:", error);
        alert("❌ Failed to save mantra. Please try again.");
        showUploadModal = false;
      });
  }

  // Handle delete event from ContentCard
  async function handleDeleteMantra(id: number | string) {
    if (
      !confirm(
        "Are you sure you want to delete this mantra? This action cannot be undone."
      )
    )
      return;
    try {
      const response = await fetch(`/api/content/${id}`, { method: "DELETE" });
      const result = await response.json();
      if (result.success) {
        mantras = mantras.filter((m) => m.id !== id);
        filteredMantras = filteredMantras.filter((m) => m.id !== id);
        alert("✅ Mantra deleted successfully.");
      } else {
        alert(
          "❌ Failed to delete mantra: " + (result.error || "Unknown error")
        );
      }
    } catch (error) {
      alert("❌ Error deleting mantra.");
      console.error(error);
    }
  }

  // Initialize with popular sort
  sortMantras("popular");
</script>

<!-- Removed duplicate logic after </script> -->

<div class="max-w-6xl mx-auto px-4 py-8">
  <!-- Header -->
  <div class="text-center mb-8">
    <h1 class="text-4xl font-bold text-gray-800 mb-4">Mantras 📿</h1>
    <p class="text-lg text-gray-600 mb-6">
      Sacred sounds for spiritual transformation and inner peace
    </p>
    <button on:click={() => (showUploadModal = true)} class="btn-primary mb-6">
      <Upload class="w-4 h-4 mr-2" />
      Share Mantra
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
          placeholder="Search mantras, meanings, or benefits..."
          class="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-black transition-colors"
        />
      </div>

      <!-- Sort Options -->
      <div class="flex gap-2">
        <button
          on:click={() => sortMantras("popular")}
          class="px-4 py-2 rounded-lg transition-colors {sortBy === 'popular'
            ? 'bg-saffron text-white'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}"
        >
          Most Popular
        </button>
        <button
          on:click={() => sortMantras("recent")}
          class="px-4 py-2 rounded-lg transition-colors {sortBy === 'recent'
            ? 'bg-saffron text-white'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}"
        >
          Recent
        </button>
        <button
          on:click={() => sortMantras("title")}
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
      Showing {filteredMantras.length}
      {filteredMantras.length === 1 ? "mantra" : "mantras"}
      {#if searchTerm}
        for "{searchTerm}"
      {/if}
    </p>
  </div>

  <!-- Mantras List -->
  <div class="space-y-8">
    {#each filteredMantras as mantra}
      <div class="card overflow-hidden relative">
        <div class="p-6 pb-12">
          <div class="flex items-start justify-between mb-4">
            <div class="flex-1">
              <h3 class="text-xl font-semibold text-gray-800 mb-2">
                {mantra.title ?? ""}
              </h3>
              <div class="flex items-center gap-2 mb-1">
                <span class="inline-flex items-center justify-center w-7 h-7 rounded-full bg-saffron/20">
                  <User class="w-5 h-5 text-saffron" />
                </span>
                <span class="text-gray-600">by You</span>
              </div>
              <p class="text-gray-600 mb-1">{mantra.sanskrit ?? ""}</p>
              <p class="text-sm text-saffron">{mantra.meaning ?? ""}</p>
            </div>
            <div class="flex items-center space-x-3">
              <button
                on:click={() => togglePlay(Number(mantra.id))}
                class="p-3 bg-saffron text-white rounded-full hover:bg-orange-600 transition-colors"
                aria-label={currentlyPlaying === Number(mantra.id)
                  ? "Pause"
                  : "Play"}
                tabindex="0"
              >
                {#if currentlyPlaying === Number(mantra.id)}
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
                  /></svg>
                {:else}
                  <svg
                    class="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    viewBox="0 0 24 24"
                  ><polygon points="5,3 19,12 5,21 5,3" /></svg>
                {/if}
              </button>
            </div>
          </div>
          {#if currentlyPlaying === Number(mantra.id) && mantra.audioUrl && mantra.audioUrl[0]}
            <div class="flex items-center gap-3 mt-2">
              <span class="inline-flex items-center justify-center w-10 h-10 rounded-full bg-saffron/10">
                <Music class="w-6 h-6 text-saffron" />
              </span>
              <audio
                src={mantra.audioUrl[0]}
                controls
                autoplay
                class="w-full"
                on:ended={() => (currentlyPlaying = null)}
                aria-label="Audio player for {mantra.title}"
              >
                Your browser does not support the audio element.
              </audio>
            </div>
          {/if}
        </div>
        <ContentCard
          content={mantra as Mantra}
          type="mantra"
          canDelete={authService.canDelete(
            { createdBy: mantra.createdBy },
            get(user) || {}
          )}
          on:delete={(e) => handleDeleteMantra(e.detail.id)}
        />
      </div>
    {/each}
  </div>

  {#if filteredMantras.length === 0}
    <div class="text-center py-16">
      <div class="flex flex-col items-center mb-6">
        <span class="inline-flex items-center justify-center w-20 h-20 rounded-full bg-saffron/10 mb-2">
          <Music class="w-12 h-12 text-saffron" />
        </span>
        <h3 class="text-2xl font-semibold text-gray-800 mb-2">No mantras found</h3>
        <p class="text-gray-600 mb-6">
          Try adjusting your search terms or explore all mantras
        </p>
        <button
          on:click={() => {
            searchTerm = "";
            handleSearch();
          }}
          class="btn-primary"
        >
          Show All Mantras
        </button>
      </div>
    </div>
  {/if}
</div>

<!-- Upload Modal -->
<UploadModal
  bind:isOpen={showUploadModal}
  contentType="mantra"
  on:submit={handleUploadSubmit}
/>

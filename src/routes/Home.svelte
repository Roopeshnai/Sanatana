<script>
  import { onMount } from 'svelte';

  let dailyQuote = 'Om Shanti Shanti Shanti';
  let trendingContent = [];

  onMount(() => {
    trendingContent = [
      { id: 1, title: 'The Power of Mantras', likes: 120 },
      { id: 2, title: 'Understanding Deity Worship', likes: 85 },
      { id: 3, title: 'Meditation - A Journey Within', likes: 45 }
    ];
  });
</script>

<style>
  /* Local component styles */
</style>

<section class="p-4">
  <div class="text-center mb-8">
    <h1 class="text-2xl font-bold">Daily Spiritual Quote</h1>
    <p class="mt-2 text-lg italic">"{dailyQuote}"</p>
  </div>

  <div class="mb-8">
    <h2 class="text-xl font-semibold">Trending Content</h2>
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
      {#each trendingContent as content}
        <div class="card p-4">
          <h3 class="font-bold text-lg">{content.title}</h3>
          <p class="text-sm text-gray-500">❤️ {content.likes} likes</p>
        </div>
      {/each}
    </div>
  </div>
</section>


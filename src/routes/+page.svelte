<script lang="ts">
  import { onMount } from "svelte";
  import Heart from "lucide-svelte/icons/heart";
  import Home from "lucide-svelte/icons/home";
  import Book from "lucide-svelte/icons/book";
  import Star from "lucide-svelte/icons/star";
  import Users from "lucide-svelte/icons/users";
  import Globe from "lucide-svelte/icons/globe";
  import LogIn from "lucide-svelte/icons/log-in";
  import {
    user,
    isAuthenticated,
    authService,
    loading,
  } from "$lib/stores/supabaseAuth.js";
  import { goto } from "$app/navigation";
  import Card from "$lib/components/ui/Card.svelte";
  import Button from "$lib/components/ui/Button.svelte";

  // Always render homepage. Only redirect if authenticated after auth check.
  onMount(async () => {
    await authService.init();
    if ($isAuthenticated) {
      window.location.href = "/dashboard";
    }
  });

  function handleGetStarted() {
    goto("/auth");
  }
</script>

<div
  class="min-h-screen bg-gradient-to-br from-saffron/20 via-orange-100 to-yellow-100 relative overflow-hidden"
>
  <!-- Background decorative elements -->
  <div class="absolute inset-0 overflow-hidden pointer-events-none">
    <div
      class="absolute top-20 left-10 w-72 h-72 bg-gradient-to-r from-saffron/20 to-orange/20 rounded-full blur-3xl"
    ></div>
    <div
      class="absolute bottom-20 right-10 w-96 h-96 bg-gradient-to-r from-yellow/20 to-gold/20 rounded-full blur-3xl"
    ></div>
    <div
      class="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-gradient-to-r from-dharma/10 to-sacred/10 rounded-full blur-3xl"
    ></div>
  </div>

  <div class="container mx-auto px-4 py-16 relative z-10">
    <div class="text-center mb-12">
      <h1 class="text-3xl md:text-5xl font-bold text-foreground mb-4">
        🕉️ <span class="text-saffron font-bold">Sanatan</span>
      </h1>
      <p class="text-lg text-muted mb-8">
        An Interactive Hindu Spiritual Community Platform
      </p>
      <div class="flex justify-center gap-4 flex-wrap">
        <button
          on:click={handleGetStarted}
          class="flex items-center gap-2 px-6 py-3 bg-saffron text-white rounded-lg hover:bg-orange-600 transition-colors font-medium"
        >
          <LogIn size={20} />
          Get Started
        </button>
      </div>
    </div>

    <!-- Hindu Philosophy Section -->
    <div class="max-w-4xl mx-auto mb-16">
      <h2
        class="text-2xl md:text-3xl font-bold text-center text-foreground mb-8"
      >
        🌟 The Greatness of <span class="text-saffron font-bold"
          >Sanatan Dharma</span
        >
      </h2>
      <div class="bg-white rounded-lg shadow-sm p-8">
        <p class="text-base text-gray-700 leading-relaxed mb-6">
          <strong class="text-saffron">Sanatan Dharma</strong> (Hinduism) is the
          world's oldest living spiritual tradition, embodying timeless wisdom that
          has guided humanity for over 5,000 years. It's not just a religion, but
          a complete way of life that embraces diversity, promotes unity, and offers
          multiple paths to spiritual realization.
        </p>
        <div class="grid md:grid-cols-3 gap-6 mt-8">
          <div class="text-center">
            <div
              class="w-16 h-16 bg-gradient-to-r from-saffron to-gold rounded-full flex items-center justify-center mx-auto mb-4"
            >
              <Book class="w-8 h-8 text-white" />
            </div>
            <h3 class="font-semibold mb-2 text-foreground">Ancient Wisdom</h3>
            <p class="text-sm text-muted">
              Vedas, Upanishads, and scriptures containing profound knowledge
            </p>
          </div>
          <div class="text-center">
            <div
              class="w-16 h-16 bg-gradient-to-r from-dharma to-sacred rounded-full flex items-center justify-center mx-auto mb-4"
            >
              <Users class="w-8 h-8 text-white" />
            </div>
            <h3 class="font-semibold mb-2 text-foreground">
              Unity in Diversity
            </h3>
            <p class="text-sm text-muted">
              Multiple paths, traditions, and practices united by common
              principles
            </p>
          </div>
          <div class="text-center">
            <div
              class="w-16 h-16 bg-gradient-to-r from-gold to-lotus rounded-full flex items-center justify-center mx-auto mb-4"
            >
              <Globe class="w-8 h-8 text-white" />
            </div>
            <h3 class="font-semibold mb-2 text-foreground">Universal Truth</h3>
            <p class="text-sm text-muted">
              "Vasudhaiva Kutumbakam" - The world is one family
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Key Principles Section -->
    <div class="max-w-6xl mx-auto mb-16">
      <h2 class="text-2xl font-bold text-center text-foreground mb-8">
        Core Principles
      </h2>
      <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="text-center">
          <div class="text-4xl mb-4">⚖️</div>
          <h3 class="font-semibold mb-2">Dharma</h3>
          <p class="text-sm text-muted">Righteous living and moral conduct</p>
          <h3 class="font-semibold mb-2">Dharma</h3>
          <p class="text-sm text-muted">Righteous living and moral conduct</p>
        </Card>
        <Card className="text-center">
          <div class="text-4xl mb-4">🎯</div>
          <h3 class="font-semibold mb-2">Artha</h3>
          <p class="text-sm text-muted">Material prosperity and security</p>
        </Card>
        <Card className="text-center">
          <div class="text-4xl mb-4">💖</div>
          <h3 class="font-semibold mb-2">Kama</h3>
          <p class="text-sm text-muted">Emotional fulfillment and desires</p>
        </Card>
        <Card className="text-center">
          <div class="text-4xl mb-4">🕉️</div>
          <h3 class="font-semibold mb-2">Moksha</h3>
          <p class="text-sm text-muted">Liberation and spiritual realization</p>
        </Card>
      </div>
    </div>

    <!-- Explore Sections -->
    <div class="max-w-6xl mx-auto mb-16">
      <h2 class="text-2xl font-bold text-center text-foreground mb-8">
        Explore & Share
      </h2>
      <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        <a href="/deities" class="block h-full group">
          <Card
            className="text-center cursor-pointer h-full flex flex-col justify-between p-6 hover:shadow-lg transition-all duration-300 group-hover:border-saffron/50"
          >
            <div>
              <div
                class="text-5xl mb-4 group-hover:scale-110 transition-transform duration-300"
              >
                🕉️
              </div>
              <h3
                class="font-semibold mb-2 text-foreground group-hover:text-saffron transition-colors"
              >
                Deities
              </h3>
              <p class="text-sm text-muted">
                Connect with divine forms and their stories
              </p>
            </div>
            <div class="mt-4 text-xs text-saffron/70 font-medium">
              Click to explore →
            </div>
          </Card>
        </a>
        <a href="/bhajans" class="block h-full group">
          <Card
            className="text-center cursor-pointer h-full flex flex-col justify-between p-6 hover:shadow-lg transition-all duration-300 group-hover:border-saffron/50"
          >
            <div>
              <div
                class="text-5xl mb-4 group-hover:scale-110 transition-transform duration-300"
              >
                🎵
              </div>
              <h3
                class="font-semibold mb-2 text-foreground group-hover:text-saffron transition-colors"
              >
                Bhajans
              </h3>
              <p class="text-sm text-muted">
                Experience devotional music and songs
              </p>
            </div>
            <div class="mt-4 text-xs text-saffron/70 font-medium">
              Click to explore →
            </div>
          </Card>
        </a>
        <a href="/mantras" class="block h-full group">
          <Card
            className="text-center cursor-pointer h-full flex flex-col justify-between p-6 hover:shadow-lg transition-all duration-300 group-hover:border-saffron/50"
          >
            <div>
              <div
                class="text-5xl mb-4 group-hover:scale-110 transition-transform duration-300"
              >
                📿
              </div>
              <h3
                class="font-semibold mb-2 text-foreground group-hover:text-saffron transition-colors"
              >
                Mantras
              </h3>
              <p class="text-sm text-muted">Learn powerful sacred chants</p>
            </div>
            <div class="mt-4 text-xs text-saffron/70 font-medium">
              Click to explore →
            </div>
          </Card>
        </a>
        <a href="/meditations" class="block h-full group">
          <Card
            className="text-center cursor-pointer h-full flex flex-col justify-between p-6 hover:shadow-lg transition-all duration-300 group-hover:border-saffron/50"
          >
            <div>
              <div
                class="text-5xl mb-4 group-hover:scale-110 transition-transform duration-300"
              >
                🧘‍♀️
              </div>
              <h3
                class="font-semibold mb-2 text-foreground group-hover:text-saffron transition-colors"
              >
                Meditations
              </h3>
              <p class="text-sm text-muted">Find inner peace and mindfulness</p>
            </div>
            <div class="mt-4 text-xs text-saffron/70 font-medium">
              Click to explore →
            </div>
          </Card>
        </a>
      </div>
    </div>

    <!-- Why Choose Hinduism Section -->
    <div class="max-w-4xl mx-auto mb-16">
      <div
        class="bg-gradient-to-r from-saffron/10 via-gold/10 to-dharma/10 rounded-2xl p-8"
      >
        <h2 class="text-2xl font-bold text-center text-foreground mb-6">
          Why Hinduism?
        </h2>
        <div class="space-y-4 text-gray-700">
          <div class="flex items-start space-x-3">
            <Star class="w-6 h-6 text-saffron mt-1 flex-shrink-0" />
            <p>
              <strong>Inclusivity:</strong> Accepts all paths to the divine - "Ekam
              sat vipra bahudha vadanti" (Truth is one, the wise call it by many
              names)
            </p>
          </div>
          <div class="flex items-start space-x-3">
            <Star class="w-6 h-6 text-saffron mt-1 flex-shrink-0" />
            <p>
              <strong>Scientific Approach:</strong> Encourages questioning, reasoning,
              and personal experience over blind faith
            </p>
          </div>
          <div class="flex items-start space-x-3">
            <Star class="w-6 h-6 text-saffron mt-1 flex-shrink-0" />
            <p>
              <strong>Holistic Living:</strong> Addresses physical, mental, emotional,
              and spiritual well-being
            </p>
          </div>
          <div class="flex items-start space-x-3">
            <Star class="w-6 h-6 text-saffron mt-1 flex-shrink-0" />
            <p>
              <strong>Environmental Harmony:</strong> Teaches respect for nature
              and all living beings
            </p>
          </div>
          <div class="flex items-start space-x-3">
            <Star class="w-6 h-6 text-saffron mt-1 flex-shrink-0" />
            <p>
              <strong>Timeless Wisdom:</strong> Offers practical guidance for modern
              life challenges
            </p>
          </div>
        </div>
      </div>
    </div>

    <div class="text-center mt-12">
      <p class="devanagari text-primary mt-2">सत्यं शिवं सुन्दरम्</p>
    </div>
  </div>
</div>

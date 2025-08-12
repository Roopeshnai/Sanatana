<script>
  import { onMount } from "svelte";
  import { page } from "$app/stores";
  import {
    user,
    isAuthenticated,
    authService,
  } from "$lib/stores/supabaseAuth.js";
  import { goto } from "$app/navigation";
  import "../app.css";
  import Navigation from "$lib/components/Navigation.svelte";

  let currentUser = null;
  let authenticated = false;
  let loading = true;

  // Subscribe to auth stores
  $: authenticated = $isAuthenticated;
  $: currentUser = $user;

  // Define which routes require authentication
  const protectedRoutes = [
    "/dashboard",
    "/festivals",
    "/bhajans",
    "/mantras",
    "/deities",
    "/meditations",
    "/puja",
    "/spiritual-practices",
    "/personalities",
    "/scriptures",
  ];
  const publicRoutes = ["/auth", "/"];

  onMount(async () => {
    // Wait for Supabase session to be checked before showing UI
    await authService.init();
    loading = false;
    checkRouteAccess();
  });

  function checkRouteAccess() {
    const currentPath = $page.url.pathname;

    // If user is on a protected route but not authenticated, redirect to auth
    if (
      protectedRoutes.some((route) => currentPath.startsWith(route)) &&
      !authenticated &&
      !loading
    ) {
      goto("/auth");
      return;
    }

    // If user is authenticated and on auth page, redirect to dashboard
    if (authenticated && currentPath === "/auth") {
      goto("/dashboard");
      return;
    }

    // If user is authenticated and on home page, redirect to dashboard
    if (authenticated && currentPath === "/") {
      goto("/dashboard");
      return;
    }
  }

  // Watch for auth state changes and route changes
  $: if (!loading) {
    checkRouteAccess();
  }

  // Also watch for page changes
  $: if ($page.url.pathname && !loading) {
    checkRouteAccess();
  }
</script>

{#if loading}
  <!-- Loading screen -->
  <div
    class="min-h-screen bg-gradient-to-br from-orange-50 to-yellow-50 flex items-center justify-center"
  >
    <div class="text-center">
      <div
        class="animate-spin rounded-full h-12 w-12 border-b-2 border-saffron mx-auto mb-4"
      ></div>
      <p class="text-gray-600">Loading...</p>
    </div>
  </div>
{:else}
  <!-- Show navigation only for authenticated users on protected routes -->
  {#if authenticated && protectedRoutes.some( (route) => $page.url.pathname.startsWith(route) )}
    <Navigation />
  {/if}

  <main
    class="min-h-screen bg-gradient-to-br from-orange-50 via-yellow-50 to-saffron-50"
  >
    <div class="min-h-[calc(100vh-140px)] p-4">
      <div class="max-w-7xl mx-auto">
        <slot />
      </div>
    </div>
  </main>
{/if}

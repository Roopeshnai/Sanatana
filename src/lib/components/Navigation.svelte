<script lang="ts">
  import { page } from "$app/stores";
  import { goto } from "$app/navigation";
  import { onMount } from "svelte";
  import {
    user,
    isAuthenticated,
    authService,
  } from "$lib/stores/supabaseAuth.js";
  import Home from "lucide-svelte/icons/home";
  import Users from "lucide-svelte/icons/users";
  import Music from "lucide-svelte/icons/music";
  import Headphones from "lucide-svelte/icons/headphones";
  import Brain from "lucide-svelte/icons/brain";
  import Flame from "lucide-svelte/icons/flame";
  import Calendar from "lucide-svelte/icons/calendar";
  import Heart from "lucide-svelte/icons/heart";
  import Search from "lucide-svelte/icons/search";
  import Bell from "lucide-svelte/icons/bell";
  import User from "lucide-svelte/icons/user";
  import Menu from "lucide-svelte/icons/menu";
  import X from "lucide-svelte/icons/x";
  import LogOut from "lucide-svelte/icons/log-out";
  import Settings from "lucide-svelte/icons/settings";
  import LayoutDashboard from "lucide-svelte/icons/layout-dashboard";

  let isMobileMenuOpen = false;
  let showProfileDropdown = false;
  type User = {
    id: number | string;
    name: string;
    email: string;
    avatar?: string;
    role?: string;
  };
  let currentUser: User | null = null;
  let authenticated = false;

  // Subscribe to auth stores
  $: authenticated = $isAuthenticated;
  $: currentUser = $user;

  onMount(() => {
    authService.init();
  });

  async function handleLogout() {
    try {
      console.log("🔄 Logout clicked - starting logout process");

      // Close dropdown immediately for better UX
      showProfileDropdown = false;
      console.log("✅ Dropdown closed");

      // Try to sign out from Supabase first
      console.log("🔄 Calling authService.signOut()");
      await authService.signOut();

      // Force complete logout to clear all data
      console.log("🔄 Calling forceLogout to clear all auth data");
      authService.forceLogout();

      // Force update local auth state to ensure UI updates immediately
      authenticated = false;
      currentUser = null;
      console.log("✅ Local component auth state cleared");

      // Navigate to home page
      console.log("🔄 Navigating to home page");
      window.location.href = "/";
    } catch (error) {
      console.error("❌ Logout error:", error);
      // Even if there's an error, force clear everything
      authService.forceLogout();
      authenticated = false;
      currentUser = null;
      window.location.href = "/";
    }
  }

  function toggleProfileDropdown() {
    showProfileDropdown = !showProfileDropdown;
  }

  function closeProfileDropdown() {
    showProfileDropdown = false;
  }

  const homeNavItem = { href: "/", label: "Home", icon: Home };

  const mainNavItems = [
    { href: "/deities", label: "Deities", icon: Users },
    { href: "/personalities", label: "Personalities", icon: Users },
    { href: "/scriptures", label: "Scriptures", icon: Users },
    { href: "/bhajans", label: "Bhajans", icon: Music },
    { href: "/mantras", label: "Mantras", icon: Headphones },
    { href: "/meditations", label: "Meditations", icon: Brain },
    { href: "/puja", label: "Puja", icon: Flame },
    { href: "/festivals", label: "Events/Festivals", icon: Calendar },
    { href: "/spiritual-practices", label: "Practices", icon: Heart },
  ];

  // Only include home for non-authenticated users
  const allNavItems = authenticated
    ? mainNavItems
    : [homeNavItem, ...mainNavItems];

  function toggleMobileMenu() {
    isMobileMenuOpen = !isMobileMenuOpen;
  }

  function closeMobileMenu() {
    isMobileMenuOpen = false;
  }

  $: currentPath = $page.url.pathname;
</script>

<!-- Main Header with Home and Sanatan -->
<nav class="bg-white shadow-md border-b border-gray-100">
  <div class="max-w-7xl mx-auto px-4">
    <div class="relative flex items-center h-16">
      <!-- Left Side Navigation - Dashboard for authenticated, Home for non-authenticated -->
      <div class="flex items-center space-x-2">
        {#if authenticated}
          <!-- Dashboard Button -->
          <a
            href="/dashboard"
            class="flex items-center space-x-1 px-3 py-2 rounded-lg transition-colors
                   {currentPath === '/dashboard'
              ? 'bg-saffron text-white'
              : 'text-gray-600 hover:text-saffron hover:bg-saffron/10'}"
          >
            <LayoutDashboard class="w-4 h-4" />
            <span class="text-lg font-semibold">Dashboard</span>
          </a>
        {:else}
          <!-- Home Button for non-authenticated users -->
          <a
            href={homeNavItem.href}
            class="flex items-center space-x-1 px-3 py-2 rounded-lg transition-colors
                   {currentPath === homeNavItem.href
              ? 'bg-saffron text-white'
              : 'text-gray-600 hover:text-saffron hover:bg-saffron/10'}"
          >
            <svelte:component this={homeNavItem.icon} class="w-4 h-4" />
            <span class="text-lg font-semibold">{homeNavItem.label}</span>
          </a>
        {/if}
      </div>

      <!-- Absolutely Centered Sanatan Logo - Hidden on mobile to save space -->
      <div
        class="absolute left-1/2 transform -translate-x-1/2 hidden sm:flex items-center space-x-2"
      >
        <div
          class="w-8 h-8 sacred-gradient rounded-full flex items-center justify-center"
        >
          <span class="text-white font-bold sanskrit">ॐ</span>
        </div>
        <span class="text-2xl font-bold text-gray-800">Sanatan</span>
      </div>

      <!-- Mobile Logo - Compact version -->
      <div
        class="sm:hidden absolute left-1/2 transform -translate-x-1/2 flex items-center"
      >
        <div
          class="w-6 h-6 sacred-gradient rounded-full flex items-center justify-center"
        >
          <span class="text-white text-sm font-bold sanskrit">ॐ</span>
        </div>
      </div>

      <!-- Right side actions -->
      <div class="flex items-center space-x-4 ml-auto">
        {#if authenticated}
          <!-- Profile Dropdown -->
          <div class="relative">
            <button
              on:click={toggleProfileDropdown}
              class="flex items-center space-x-2 p-2 text-gray-600 hover:text-saffron transition-colors"
            >
              <img
                src={currentUser ? currentUser.avatar : ""}
                alt={currentUser ? currentUser.name : ""}
                class="w-6 h-6 rounded-full"
              />
              <span class="hidden md:block text-sm font-medium"
                >{currentUser ? currentUser.name.split(" ")[0] : ""}</span
              >
            </button>
            {#if showProfileDropdown}
              <div
                class="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-gray-100 z-50"
              >
                <div class="px-4 py-3 border-b border-gray-100">
                  <p class="text-sm font-medium text-gray-800">
                    {currentUser ? currentUser.name : ""}
                  </p>
                  {#if currentUser}
                    <p class="text-xs text-gray-500">{currentUser.email}</p>
                  {/if}
                  {#if currentUser && currentUser.role === "admin"}
                    <span
                      class="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded mt-1"
                      >Admin</span
                    >
                  {/if}
                </div>
                <a
                  href="/dashboard"
                  class="block px-4 py-2 text-sm text-gray-600 hover:bg-saffron/10 hover:text-saffron transition-colors"
                >
                  <LayoutDashboard class="w-4 h-4 mr-2 inline-block" />Dashboard
                </a>
                <a
                  href="/settings"
                  class="block px-4 py-2 text-sm text-gray-600 hover:bg-saffron/10 hover:text-saffron transition-colors"
                >
                  <Settings class="w-4 h-4 mr-2 inline-block" />Settings
                </a>
                <hr class="my-1" />
                <button
                  on:click={handleLogout}
                  class="w-full text-left block px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut class="w-4 h-4 mr-2 inline-block" />Logout
                </button>
              </div>
            {/if}
          </div>
        {:else}
          <!-- Sign In Button -->
          <a
            href="/auth"
            class="flex items-center space-x-1 px-3 py-2 rounded-lg transition-colors text-gray-600 hover:text-saffron hover:bg-saffron/10"
          >
            <User class="w-4 h-4" />
            <span class="text-lg font-semibold">Sign In</span>
          </a>
        {/if}

        <!-- Mobile menu button -->
        <button
          on:click={toggleMobileMenu}
          class="md:hidden p-2 text-gray-600 hover:text-saffron transition-colors"
        >
          {#if isMobileMenuOpen}
            <X class="w-5 h-5" />
          {:else}
            <Menu class="w-5 h-5" />
          {/if}
        </button>
      </div>
    </div>
  </div>

  <!-- Secondary Navigation Bar (All other routes) -->
  <div class="bg-gray-50 shadow-inner border-t border-gray-200">
    <div class="max-w-7xl mx-auto px-4">
      <div class="hidden md:flex justify-center items-center py-3 space-x-1">
        {#each mainNavItems as item}
          <a
            href={item.href}
            class="flex items-center space-x-1 px-3 py-2 rounded-lg transition-colors
                   {currentPath === item.href
              ? 'bg-saffron text-white'
              : 'text-gray-600 hover:text-saffron hover:bg-saffron/10'}"
          >
            <svelte:component this={item.icon} class="w-4 h-4" />
            <span class="text-lg font-semibold">{item.label}</span>
          </a>
        {/each}
      </div>
    </div>
  </div>

  <!-- Mobile Navigation -->
  {#if isMobileMenuOpen}
    <div class="md:hidden bg-white border-t border-gray-100">
      <div class="px-4 py-2 space-y-1">
        {#each allNavItems as item}
          <a
            href={item.href}
            on:click={closeMobileMenu}
            class="flex items-center space-x-3 px-3 py-3 rounded-lg transition-colors
                   {currentPath === item.href
              ? 'bg-saffron text-white'
              : 'text-gray-600 hover:text-saffron hover:bg-saffron/10'}"
          >
            <svelte:component this={item.icon} class="w-5 h-5" />
            <span class="font-medium">{item.label}</span>
          </a>
        {/each}
      </div>
    </div>
  {/if}
</nav>

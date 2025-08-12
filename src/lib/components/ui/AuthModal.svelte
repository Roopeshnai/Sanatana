<script>
  import { createEventDispatcher } from "svelte";
  import X from "lucide-svelte/icons/x";
  import User from "lucide-svelte/icons/user";
  import Mail from "lucide-svelte/icons/mail";
  import Lock from "lucide-svelte/icons/lock";
  import Eye from "lucide-svelte/icons/eye";
  import EyeOff from "lucide-svelte/icons/eye-off";
  import {
    authService,
    loading as authLoading,
  } from "$lib/stores/supabaseAuth.js";
  import Button from "./Button.svelte";

  export let isOpen = false;

  const dispatch = createEventDispatcher();

  let mode = "login"; // 'login' or 'register'
  let loading = false;
  let error = "";
  let showPassword = false;

  // Form fields
  let username = "";
  let email = "";
  let name = "";
  let password = "";
  let confirmPassword = "";

  function closeModal() {
    isOpen = false;
    resetForm();
  }

  function resetForm() {
    username = "";
    email = "";
    name = "";
    password = "";
    confirmPassword = "";
    error = "";
    loading = false;
    showPassword = false;
  }

  function switchMode() {
    mode = mode === "login" ? "register" : "login";
    error = "";
  }

  async function handleSubmit() {
    error = "";

    // For Supabase, we need email for both login and register
    const loginEmail = mode === "login" ? email || username : email;

    if (!loginEmail || !password) {
      error = "Please fill in all required fields";
      return;
    }

    if (mode === "register") {
      if (password !== confirmPassword) {
        error = "Passwords do not match";
        return;
      }
      if (password.length < 6) {
        error = "Password must be at least 6 characters";
        return;
      }
    }

    loading = true;

    try {
      let result;

      if (mode === "login") {
        result = await authService.signIn(loginEmail, password);
      } else {
        result = await authService.signUp(
          loginEmail,
          password,
          name || username
        );
      }

      if (result.error) {
        if (
          typeof result.error === "object" &&
          result.error !== null &&
          "message" in result.error &&
          typeof result.error.message === "string"
        ) {
          error = result.error.message;
        } else if (typeof result.error === "string") {
          error = result.error;
        } else {
          error = "Authentication failed";
        }
      } else {
        // Wait for store to update
        setTimeout(() => {
          dispatch("success", { mode });
          closeModal();
          // Redirect to dashboard immediately after login/signup
          import("$app/navigation").then(({ goto }) => goto("/dashboard"));
          if (mode === "register") {
            alert(
              "Registration successful! Please check your email to verify your account."
            );
          }
        }, 100);
      }
    } catch (err) {
      error = "An error occurred. Please try again.";
      console.error("Auth error:", err);
    }

    loading = false;
  }

  function togglePasswordVisibility() {
    showPassword = !showPassword;
  }
</script>

{#if isOpen}
  <!-- Modal Backdrop -->
  <div
    class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
  >
    <div class="bg-white rounded-xl shadow-2xl max-w-md w-full">
      <!-- Header -->
      <div
        class="flex items-center justify-between p-6 border-b border-gray-200"
      >
        <h2 class="text-2xl font-bold text-gray-800">
          {mode === "login" ? "Welcome Back" : "Create Account"}
        </h2>
        <button
          on:click={closeModal}
          class="p-2 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X class="w-6 h-6" />
        </button>
      </div>

      <!-- Form -->
      <form on:submit|preventDefault={handleSubmit} class="p-6 space-y-4">
        {#if error}
          <div
            class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm"
          >
            {error}
          </div>
        {/if}

        <!-- Username -->
        <div>
          <label
            for="username"
            class="block text-sm font-medium text-gray-700 mb-2"
          >
            Username *
          </label>
          <div class="relative">
            <User
              class="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
            />
            <input
              id="username"
              bind:value={username}
              type="text"
              required
              placeholder="Enter your username"
              class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
            />
          </div>
        </div>

        {#if mode === "register"}
          <!-- Email -->
          <div>
            <label
              for="email"
              class="block text-sm font-medium text-gray-700 mb-2"
            >
              Email *
            </label>
            <div class="relative">
              <Mail
                class="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
              />
              <input
                id="email"
                bind:value={email}
                type="email"
                required
                placeholder="Enter your email"
                class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
              />
            </div>
          </div>

          <!-- Name -->
          <div>
            <label
              for="name"
              class="block text-sm font-medium text-gray-700 mb-2"
            >
              Full Name
            </label>
            <input
              id="name"
              bind:value={name}
              type="text"
              placeholder="Enter your full name"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
            />
          </div>
        {/if}

        <!-- Password -->
        <div>
          <label
            for="password"
            class="block text-sm font-medium text-gray-700 mb-2"
          >
            Password *
          </label>
          <div class="relative">
            <Lock
              class="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
            />
            <input
              id="password"
              bind:value={password}
              type={showPassword ? "text" : "password"}
              required
              placeholder="Enter your password"
              class="w-full pl-10 pr-12 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
            />
            <button
              type="button"
              on:click={togglePasswordVisibility}
              class="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {#if showPassword}
                <EyeOff class="w-5 h-5" />
              {:else}
                <Eye class="w-5 h-5" />
              {/if}
            </button>
          </div>
        </div>

        {#if mode === "register"}
          <!-- Confirm Password -->
          <div>
            <label
              for="confirmPassword"
              class="block text-sm font-medium text-gray-700 mb-2"
            >
              Confirm Password *
            </label>
            <div class="relative">
              <Lock
                class="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
              />
              <input
                id="confirmPassword"
                bind:value={confirmPassword}
                type={showPassword ? "text" : "password"}
                required
                placeholder="Confirm your password"
                class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
              />
            </div>
          </div>
        {/if}

        <!-- Actions -->
        <div class="space-y-4 pt-4">
          <Button
            variant="primary"
            type="submit"
            className="w-full"
            disabled={loading}
          >
            {#if loading}
              Signing {mode === "login" ? "In" : "Up"}...
            {:else}
              {mode === "login" ? "Sign In" : "Create Account"}
            {/if}
          </Button>

          <div class="text-center">
            <button
              type="button"
              on:click={switchMode}
              class="text-saffron hover:text-orange-600 transition-colors text-sm"
            >
              {mode === "login"
                ? "Don't have an account? Sign up"
                : "Already have an account? Sign in"}
            </button>
          </div>
        </div>
      </form>
    </div>
  </div>
{/if}

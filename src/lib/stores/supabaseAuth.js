import { writable } from "svelte/store";
import { supabase } from "$lib/supabase.js";

// Auth stores
// Accepts null or user object
export const user = writable(
  /** @type {null | { id: any; email: any; name: any; avatar: any; role: any; createdAt: any }} */ (
    null
  )
);
export const isAuthenticated = writable(false);
export const loading = writable(true);

class SupabaseAuthService {
  constructor() {
    this.init();
  }

  async init() {
    loading.set(true);

    try {
      // Get initial session
      const {
        data: { session },
      } = await supabase.auth.getSession();
      console.log("🔄 Initial session check:", session ? "Found" : "None");
      this.setAuthState(session);

      // Listen for auth changes
      supabase.auth.onAuthStateChange((event, session) => {
        console.log(
          "🔄 Auth state change event:",
          event,
          session ? "Session exists" : "No session"
        );
        this.setAuthState(session);
      });
    } catch (error) {
      console.error("❌ Auth init error:", error);
      // Clear auth state on error
      user.set(null);
      isAuthenticated.set(false);
    } finally {
      loading.set(false);
    }
  }

  /**
   * @param {any} session
   */
  setAuthState(session) {
    console.log("🔄 setAuthState called with session:", session);

    if (session && session.user) {
      console.log("✅ Valid session found, user:", session.user.email);
      const userData = {
        id: session.user.id,
        email: session.user.email,
        name:
          session.user.user_metadata?.full_name ||
          session.user.email?.split("@")[0] ||
          "User",
        avatar:
          session.user.user_metadata?.avatar_url ||
          `https://ui-avatars.com/api/?name=${encodeURIComponent(
            session.user.email?.split("@")[0] || "User"
          )}&background=ff6b35&color=fff`,
        role: session.user.user_metadata?.role || "user", // Default role
        createdAt: session.user.created_at,
      };
      user.set(userData || null);
      isAuthenticated.set(true);
      console.log("✅ User authenticated:", userData.email);
    } else {
      console.log("❌ No valid session, clearing auth state");
      user.set(null);
      isAuthenticated.set(false);
    }
  }

  /**
   * @param {string} email
   * @param {string} password
   * @param {string} [fullName]
   */
  async signUp(email = "", password = "", fullName = "") {
    loading.set(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            role: "user",
          },
        },
      });
      if (error) throw error;
      // Immediately update session after signup
      const {
        data: { session },
      } = await supabase.auth.getSession();
      this.setAuthState(session);
      return { data, error: null };
    } catch (error) {
      console.error("Sign up error:", error);
      return { data: null, error };
    } finally {
      loading.set(false);
    }
  }

  /**
   * @param {string} email
   * @param {string} password
   */
  async signIn(email = "", password = "") {
    loading.set(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
      // Immediately update session after login
      const {
        data: { session },
      } = await supabase.auth.getSession();
      this.setAuthState(session);
      return { data, error: null };
    } catch (error) {
      console.error("Sign in error:", error);
      return { data: null, error };
    } finally {
      loading.set(false);
    }
  }

  async signOut() {
    console.log("🔄 AuthService.signOut() called");
    loading.set(true);

    try {
      console.log("🔄 Calling supabase.auth.signOut()");
      const { error } = await supabase.auth.signOut();

      if (error) {
        console.error("❌ Supabase signOut error:", error);
        // Don't throw error, we'll clear local state anyway
      } else {
        console.log("✅ Supabase signOut successful");
      }
    } catch (error) {
      console.error("❌ Sign out network error:", error);
      // Network error - we'll clear local state anyway
    }

    // Always clear local auth state regardless of network errors
    console.log("🔄 Clearing local auth state");
    user.set(null);
    isAuthenticated.set(false);
    loading.set(false);

    console.log("✅ Local auth state cleared - user logged out");
    return { error: null };
  }

  /**
   * @param {string} email
   */
  async resetPassword(email = "") {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) throw error;
      return { error: null };
    } catch (error) {
      console.error("Reset password error:", error);
      return { error };
    }
  }

  /**
   * @param {object} updates
   */
  async updateProfile(updates = {}) {
    loading.set(true);

    try {
      const { data, error } = await supabase.auth.updateUser({
        data: updates,
      });

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      console.error("Update profile error:", error);
      return { data: null, error };
    } finally {
      loading.set(false);
    }
  }

  // Force logout - clears everything including local storage
  forceLogout() {
    console.log("🔄 Force logout - clearing all auth data");

    // Clear Svelte stores
    user.set(null);
    isAuthenticated.set(false);
    loading.set(false);

    // Clear any local storage related to auth
    if (typeof window !== "undefined") {
      localStorage.removeItem("supabase.auth.token");
      localStorage.removeItem("sb-dmmwcanlfgobiwmxcpox-auth-token");

      // Clear any session storage
      sessionStorage.clear();

      // Clear all supabase related items from localStorage
      Object.keys(localStorage).forEach((key) => {
        if (key.includes("supabase") || key.includes("sb-")) {
          localStorage.removeItem(key);
        }
      });
    }

    console.log("✅ Force logout complete - all auth data cleared");
  }

  // Helper method to check if user can delete content
  /**
   * @param {object} content
   * @param {object} currentUser
   */
  canDelete(content = {}, currentUser = {}) {
    if (!currentUser) return false;

    // Admin can delete anything
    if (
      currentUser &&
      typeof currentUser === "object" &&
      "role" in currentUser &&
      currentUser.role === "admin"
    )
      return true;

    // Users can delete their own content
    return (
      content &&
      typeof content === "object" &&
      "createdBy" in content &&
      currentUser &&
      typeof currentUser === "object" &&
      "id" in currentUser &&
      content.createdBy === currentUser.id
    );
  }
}

export const authService = new SupabaseAuthService();

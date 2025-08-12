<script>
  import { onMount } from 'svelte';
  import { user, isAuthenticated, authService } from '$lib/stores/supabaseAuth.js';
  import { supabase } from '$lib/supabase.js';
  import { goto } from '$app/navigation';
  import ArrowLeft from 'lucide-svelte/icons/arrow-left';
  import Camera from 'lucide-svelte/icons/camera';
  import Save from 'lucide-svelte/icons/save';
  import User from 'lucide-svelte/icons/user';
  import Upload from 'lucide-svelte/icons/upload';
  import Check from 'lucide-svelte/icons/check';
  import X from 'lucide-svelte/icons/x';
  import AlertCircle from 'lucide-svelte/icons/alert-circle';

  let currentUser;
  let authenticated;
  $: authenticated = $isAuthenticated;
  $: currentUser = $user;

  // Form data
  let profileData = {
    name: '',
    bio: ''
  };

  // UI state
  let selectedFile = null;
  let uploading = false;
  let saving = false;
  let message = '';
  let messageType = 'error'; // 'success' or 'error'
  let previewUrl = null;

  onMount(async () => {
    await authService.init();
    
    if (!$isAuthenticated) {
      goto('/auth');
      return;
    }
    
    // Initialize form data
    if ($user) {
      profileData = {
        name: $user.name || '',
        bio: $user.bio || ''
      };
    }
  });

  // Watch for user changes
  $: if (currentUser) {
    profileData = {
      name: currentUser.name || '',
      bio: currentUser.bio || ''
    };
  }

  function handleFileChange(event) {
    const file = event.target.files[0];
    if (file) {
      selectedFile = file;
      // Create preview URL
      const reader = new FileReader();
      reader.onload = (e) => {
        previewUrl = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  function clearFileSelection() {
    selectedFile = null;
    previewUrl = null;
    // Clear the file input
    const fileInput = document.querySelector('input[type="file"]');
    if (fileInput) fileInput.value = '';
  }

  async function uploadProfilePicture() {
    if (!selectedFile) {
      showMessage('Please select a file first', 'error');
      return;
    }

    if (!selectedFile.type.startsWith('image/')) {
      showMessage('Please select a valid image file', 'error');
      return;
    }

    // Check file size - allow up to 50MB for HD images
    if (selectedFile.size > 50 * 1024 * 1024) {
      showMessage('File size must be less than 50MB', 'error');
      return;
    }

    try {
      uploading = true;
      message = '';

      // Create FormData for file upload
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('contentType', 'profile');
      formData.append('optimize', 'true');

      // Upload using our enhanced upload API
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || 'Upload failed');
      }

      // Get the uploaded image URL with fallback options
      const imageUrl = result.data.urls?.original || 
                      result.data.urls?.large || 
                      result.data.url ||
                      `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.name || 'User')}&size=400&background=ff6b35&color=fff&format=png&rounded=true`;

      console.log('📸 Upload result:', result);
      console.log('🔗 Using image URL:', imageUrl);
      console.log('📊 Image URL length:', imageUrl.length);
      console.log('🎯 Is data URL:', imageUrl.startsWith('data:'));

      // Update user profile with the new avatar URL
      const profileUpdate = await authService.updateProfile({ 
        avatar_url: imageUrl 
      });

      if (profileUpdate.error) {
        throw new Error(profileUpdate.error.message);
      }

      showMessage('Profile picture updated successfully! 🎉', 'success');
      clearFileSelection();
      
      // Force user store update to reflect new avatar immediately
      await authService.init();
      
    } catch (error) {
      console.error('Error uploading profile picture:', error);
      showMessage(`Failed to upload image: ${error.message}`, 'error');
    } finally {
      uploading = false;
    }
  }

  async function saveProfile() {
    try {
      saving = true;
      message = '';

      // Validate input
      if (!profileData.name.trim()) {
        showMessage('Name is required', 'error');
        return;
      }

      // Update profile
      await authService.updateProfile({
        full_name: profileData.name.trim(),
        bio: profileData.bio.trim()
      });

      showMessage('Profile updated successfully!', 'success');
      
      // Auto-redirect to dashboard after a brief delay to show success message
      setTimeout(() => {
        goto('/dashboard');
      }, 1500);
    } catch (error) {
      console.error('Error updating profile:', error);
      showMessage('Failed to update profile. Please try again.', 'error');
    } finally {
      saving = false;
    }
  }

  function showMessage(text, type) {
    message = text;
    messageType = type;
    // Auto-clear success messages
    if (type === 'success') {
      setTimeout(() => {
        message = '';
      }, 3000);
    }
  }

  function goBack() {
    goto('/dashboard');
  }
</script>

{#if authenticated && currentUser}
  <div class="max-w-4xl mx-auto px-4 py-8">
    <!-- Header -->
    <div class="bg-white rounded-xl shadow-md overflow-hidden">
      <div class="bg-gradient-to-r from-saffron to-orange-500 p-6">
        <div class="flex items-center justify-between">
          <button 
            on:click={goBack}
            class="flex items-center space-x-2 text-white hover:text-orange-100 transition-colors"
          >
            <ArrowLeft class="w-5 h-5" />
            <span class="font-medium">Back to Dashboard</span>
          </button>
          <div class="text-right">
            <h1 class="text-2xl font-bold text-white">Profile Settings</h1>
            <p class="text-orange-100">Manage your account information</p>
          </div>
        </div>
      </div>

      <!-- Content -->
      <div class="p-6">
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <!-- Profile Picture Section -->
          <div class="lg:col-span-1">
            <div class="bg-gray-50 rounded-xl p-6">
              <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                <Camera class="w-5 h-5 mr-2 text-saffron" />
                Profile Picture
              </h3>
              
              <div class="text-center">
                <div class="relative inline-block">
                  <img 
                    src={previewUrl || currentUser.avatar} 
                    alt="Profile" 
                    class="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg"
                  />
                  {#if previewUrl}
                    <div class="absolute top-0 right-0 bg-green-500 text-white rounded-full p-1">
                      <Check class="w-4 h-4" />
                    </div>
                  {/if}
                </div>
                
                <div class="mt-4">
                  <label class="block">
                    <span class="sr-only">Choose profile photo</span>
                    <input 
                      type="file" 
                      accept="image/*" 
                      on:change={handleFileChange}
                      class="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-saffron file:text-white hover:file:bg-orange-600"
                    />
                  </label>
                  
                  {#if previewUrl}
                    <button 
                      on:click={clearFileSelection}
                      class="mt-2 text-sm text-red-600 hover:text-red-800 flex items-center justify-center mx-auto"
                    >
                      <X class="w-4 h-4 mr-1" />
                      Clear Selection
                    </button>
                  {/if}
                </div>
                
                <button 
                  on:click={uploadProfilePicture}
                  disabled={!selectedFile || uploading}
                  class="mt-4 w-full bg-saffron text-white py-2 px-4 rounded-lg font-medium hover:bg-orange-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
                >
                  {#if uploading}
                    <Upload class="w-4 h-4 mr-2 animate-spin" />
                    Uploading...
                  {:else}
                    <Upload class="w-4 h-4 mr-2" />
                    Upload Picture
                  {/if}
                </button>
              </div>
            </div>
          </div>

          <!-- Profile Information -->
          <div class="lg:col-span-2">
            <div class="bg-gray-50 rounded-xl p-6">
              <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                <User class="w-5 h-5 mr-2 text-saffron" />
                Profile Information
              </h3>
              
              <div class="space-y-6">
                <div>
                  <label for="profile-name" class="block text-sm font-medium text-gray-700 mb-2">
                    Full Name *
                  </label>
                  <input 
                    id="profile-name"
                    type="text" 
                    bind:value={profileData.name}
                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-black transition-colors"
                    placeholder="Enter your full name"
                  />
                </div>

                <div>
                  <label for="profile-email" class="block text-sm font-medium text-gray-700 mb-2">
                    Email Address
                  </label>
                  <input 
                    id="profile-email"
                    type="email" 
                    value={currentUser.email}
                    disabled
                    class="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-100 text-gray-500 cursor-not-allowed"
                  />
                  <p class="text-xs text-gray-500 mt-1">Email cannot be changed from this page</p>
                </div>

                <div>
                  <label for="profile-bio" class="block text-sm font-medium text-gray-700 mb-2">
                    Bio
                  </label>
                  <textarea 
                    id="profile-bio"
                    bind:value={profileData.bio}
                    rows="4"
                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-black transition-colors resize-none"
                    placeholder="Tell us about yourself..."
                  ></textarea>
                </div>

                <div class="flex items-center justify-end pt-4">
                  <button 
                    on:click={saveProfile}
                    disabled={saving}
                    class="bg-saffron text-white py-2 px-6 rounded-lg font-medium hover:bg-orange-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center"
                  >
                    {#if saving}
                      <Upload class="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    {:else}
                      <Save class="w-4 h-4 mr-2" />
                      Save Changes
                    {/if}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Message Display -->
        {#if message}
          <div class={`mt-6 p-4 rounded-lg flex items-center ${messageType === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
            {#if messageType === 'success'}
              <Check class="w-5 h-5 mr-2" />
            {:else}
              <AlertCircle class="w-5 h-5 mr-2" />
            {/if}
            {message}
          </div>
        {/if}
      </div>
    </div>
  </div>
{:else}
  <div class="flex items-center justify-center min-h-screen">
    <div class="text-center">
      <div class="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
        <User class="w-8 h-8 text-gray-400" />
      </div>
      <h2 class="text-xl font-semibold text-gray-800 mb-2">Authentication Required</h2>
      <p class="text-gray-600 mb-4">You must be logged in to access settings.</p>
      <a href="/auth" class="bg-saffron text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors">
        Sign In
      </a>
    </div>
  </div>
{/if}

<script>
  import { goto } from '$app/navigation';
  import AuthModal from '$lib/components/ui/AuthModal.svelte';

  let showAuthModal = true;

  function handleAuthSuccess() {
    showAuthModal = false;
    // You can redirect to dashboard or any other page after successful login
    goto('/dashboard');
  }

  function handleModalClose() {
    // Redirect to homepage when modal is closed
    goto('/');
  }

  // Watch for changes in showAuthModal to handle close button
  $: if (!showAuthModal) {
    handleModalClose();
  }
</script>

<AuthModal bind:isOpen={showAuthModal} on:success={handleAuthSuccess} />

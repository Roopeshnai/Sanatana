<script>
  import { createEventDispatcher } from 'svelte';
  
  export let variant = 'primary';
  export let className = '';
  export let type = 'button';
  export let disabled = false;
  
  const dispatch = createEventDispatcher();
  
  function handleClick(event) {
    dispatch('click', event);
  }
</script>

<button 
  class="btn-{variant} {className}" 
  {type}
  {disabled}
  on:click={handleClick}
>
  <slot></slot>
</button>

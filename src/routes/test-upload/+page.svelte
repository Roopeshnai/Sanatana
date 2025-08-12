<script>
  let selectedFile = null;
  let uploading = false;
  let result = null;
  let error = null;

  function handleFileChange(event) {
    selectedFile = event.target.files[0];
    error = null;
    result = null;
  }

  async function testUpload() {
    if (!selectedFile) {
      error = 'Please select a file first';
      return;
    }

    try {
      uploading = true;
      error = null;

      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('contentType', 'profile');
      formData.append('optimize', 'true');

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });

      const data = await response.json();
      result = data;

      if (!data.success) {
        error = data.error;
      }
    } catch (err) {
      error = err.message;
    } finally {
      uploading = false;
    }
  }
</script>

<div class="max-w-2xl mx-auto p-8">
  <h1 class="text-2xl font-bold mb-6">Upload Test Page</h1>
  
  <div class="space-y-4">
    <div>
      <label for="fileInput" class="block mb-2">Select Image File:</label>
      <input 
        id="fileInput" type="file" 
        accept="image/*" 
        on:change={handleFileChange}
        class="block w-full"
      />
    </div>

    {#if selectedFile}
      <div class="p-4 bg-gray-100 rounded">
        <p><strong>File:</strong> {selectedFile.name}</p>
        <p><strong>Size:</strong> {(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
        <p><strong>Type:</strong> {selectedFile.type}</p>
      </div>
    {/if}

    <button 
      on:click={testUpload}
      disabled={!selectedFile || uploading}
      class="bg-blue-500 text-white px-6 py-2 rounded disabled:bg-gray-300"
    >
      {uploading ? 'Uploading...' : 'Test Upload'}
    </button>

    {#if error}
      <div class="p-4 bg-red-100 text-red-800 rounded">
        <strong>Error:</strong> {error}
      </div>
    {/if}

    {#if result}
      <div class="p-4 bg-green-100 rounded">
        <h3 class="font-bold mb-2">Upload Result:</h3>
        <pre class="text-sm overflow-auto">{JSON.stringify(result, null, 2)}</pre>
      </div>
    {/if}

    {#if result?.success && result.data.urls}
      <div class="p-4 bg-blue-100 rounded">
        <h3 class="font-bold mb-2">Generated URLs:</h3>
        {#each Object.entries(result.data.urls) as [key, url]}
          <div class="mb-2">
            <strong>{key}:</strong> 
            <a href={url} target="_blank" class="text-blue-600 underline block">{url}</a>
            <img src={url} alt={key} class="w-20 h-20 object-cover border mt-1" />
          </div>
        {/each}
      </div>
    {/if}
  </div>
</div>

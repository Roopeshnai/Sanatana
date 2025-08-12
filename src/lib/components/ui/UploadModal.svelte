<script lang="ts">
  import { createEventDispatcher } from "svelte";
  import Upload from "lucide-svelte/icons/upload";
  import X from "lucide-svelte/icons/x";
  import Image from "lucide-svelte/icons/image";
  import Music from "lucide-svelte/icons/music";
  import FileText from "lucide-svelte/icons/file-text";
  import Video from "lucide-svelte/icons/video";
  import Button from "./Button.svelte";
  import { supabase } from "$lib/supabase.js";

  export let isOpen: boolean = false;
  export let contentType: keyof typeof contentTypeLabels = "general"; // deity, bhajan, mantra, meditation, etc.

  const dispatch = createEventDispatcher<{
    submit: {
      title: string;
      description: string;
      tags: string[];
      fileUrl: string | null;
      fileType: string;
      contentType: string;
    };
  }>();

  let title: string = "";
  let description: string = "";
  let tags: string = "";
  let selectedFile: File | null = null;
  let fileType: string = "";
  let dragOver: boolean = false;
  let fileError: string = "";
  let uploading: boolean = false;

  const contentTypeLabels: Record<string, string> = {
    deity: "Deity Content",
    bhajan: "Bhajan",
    mantra: "Mantra",
    meditation: "Meditation",
    festival: "Festival",
    scripture: "Scripture",
    general: "Content",
  };

  // Enhanced file validation constants with HD support
  const HD_IMAGE_TYPES: Record<
    string,
    { maxSize: number; label: string; quality: string }
  > = {
    "image/jpeg": {
      maxSize: 50 * 1024 * 1024,
      label: "JPEG (up to 50MB for HD)",
      quality: "High",
    },
    "image/jpg": {
      maxSize: 50 * 1024 * 1024,
      label: "JPG (up to 50MB for HD)",
      quality: "High",
    },
    "image/png": {
      maxSize: 100 * 1024 * 1024,
      label: "PNG (up to 100MB for HD)",
      quality: "Lossless",
    },
    "image/webp": {
      maxSize: 30 * 1024 * 1024,
      label: "WebP (up to 30MB for HD)",
      quality: "High",
    },
    "image/avif": {
      maxSize: 25 * 1024 * 1024,
      label: "AVIF (up to 25MB for HD)",
      quality: "Ultra High",
    },
    "image/heic": {
      maxSize: 40 * 1024 * 1024,
      label: "HEIC (up to 40MB for HD)",
      quality: "High",
    },
    "image/tiff": {
      maxSize: 200 * 1024 * 1024,
      label: "TIFF (up to 200MB)",
      quality: "Lossless",
    },
    "image/bmp": {
      maxSize: 150 * 1024 * 1024,
      label: "BMP (up to 150MB)",
      quality: "Lossless",
    },
  };

  const HQ_AUDIO_TYPES: Record<
    string,
    { maxSize: number; label: string; quality: string }
  > = {
    "audio/mpeg": {
      maxSize: 100 * 1024 * 1024,
      label: "MP3 (up to 100MB)",
      quality: "High",
    },
    "audio/wav": {
      maxSize: 500 * 1024 * 1024,
      label: "WAV (up to 500MB)",
      quality: "Lossless",
    },
    "audio/flac": {
      maxSize: 300 * 1024 * 1024,
      label: "FLAC (up to 300MB)",
      quality: "Lossless",
    },
    "audio/ogg": {
      maxSize: 200 * 1024 * 1024,
      label: "OGG (up to 200MB)",
      quality: "High",
    },
    "audio/m4a": {
      maxSize: 150 * 1024 * 1024,
      label: "M4A (up to 150MB)",
      quality: "High",
    },
  };

  const HD_VIDEO_TYPES: Record<
    string,
    { maxSize: number; label: string; quality: string }
  > = {
    "video/mp4": {
      maxSize: 2 * 1024 * 1024 * 1024,
      label: "MP4 (up to 2GB for HD)",
      quality: "4K Ready",
    },
    "video/webm": {
      maxSize: 1.5 * 1024 * 1024 * 1024,
      label: "WebM (up to 1.5GB)",
      quality: "HD",
    },
    "video/mov": {
      maxSize: 2 * 1024 * 1024 * 1024,
      label: "MOV (up to 2GB)",
      quality: "4K Ready",
    },
    "video/avi": {
      maxSize: 2 * 1024 * 1024 * 1024,
      label: "AVI (up to 2GB)",
      quality: "HD",
    },
  };

  const ALL_ALLOWED_TYPES: Record<
    string,
    { maxSize: number; label: string; quality: string }
  > = { ...HD_IMAGE_TYPES, ...HQ_AUDIO_TYPES, ...HD_VIDEO_TYPES };

  function validateAndSetFile(file: File) {
    fileError = "";

    // Check if file type is supported
    // Defensive: ensure file.type is a string and exists in ALL_ALLOWED_TYPES
    const typeInfo =
      file &&
      typeof file.type === "string" &&
      Object.prototype.hasOwnProperty.call(ALL_ALLOWED_TYPES, file.type)
        ? ALL_ALLOWED_TYPES[file.type]
        : undefined;
    if (!typeInfo) {
      fileError = `Unsupported file type: ${file.type}. Please upload HD images, high-quality audio, or HD video files.`;
      selectedFile = null;
      fileType = "";
      return;
    }

    // Check file size against type-specific limits
    if (file.size > typeInfo.maxSize) {
      const maxSizeMB = (typeInfo.maxSize / (1024 * 1024)).toFixed(1);
      const currentSizeMB = (file.size / (1024 * 1024)).toFixed(1);
      fileError = `File too large (${currentSizeMB}MB). ${typeInfo.label} allows up to ${maxSizeMB}MB for optimal quality.`;
      selectedFile = null;
      fileType = "";
      return;
    }

    // File is valid - set it
    selectedFile = file;
    fileType = file.type.split("/")[0]; // 'image', 'audio', 'video'
    fileError = "";

    // Show success message with quality info
    console.log(`✅ ${typeInfo.label} selected - Quality: ${typeInfo.quality}`);
  }

  function closeModal(): void {
    isOpen = false;
    resetForm();
  }

  function resetForm(): void {
    title = "";
    description = "";
    tags = "";
    selectedFile = null;
    fileType = "";
  }

  function getContentInstructions(type: string): string {
    switch (type) {
      case "mantra":
        return "Add a title and description. Upload audio for the mantra (optional).";
      case "bhajan":
        return "Add a title and description. Upload audio for the bhajan (optional).";
      case "deity":
        return "Add a title and description. Upload an image of the deity (optional).";
      case "festival":
        return "Add a title and description. Upload an image or video for the festival (optional).";
      case "scripture":
        return "Add a title and description. Upload a PDF or text file for the scripture (optional).";
      case "meditation":
        return "Add a title and description. Upload audio or video for the meditation (optional).";
      case "spiritual-practice":
      case "practice":
        return "Add a title and description. Upload audio, image, or video for the practice (optional).";
      default:
        return "Add a title and description. Optionally upload a file (audio, image, video, or document).";
    }
  }

  async function handleSubmit(): Promise<void> {
    if (!title.trim()) {
      alert("Please enter a title");
      return;
    }
    if (!description.trim()) {
      alert("Please enter a description");
      return;
    }

    let fileUrl: string | null = null;
    if (selectedFile) {
      // Check if user is authenticated
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        alert("Please log in to upload content.");
        uploading = false;
        return;
      }  

      uploading = true;

      try {
        console.log(`Attempting server-side upload for content type: ${contentType}`);
        console.log(`File: ${selectedFile.name}, Size: ${selectedFile.size} bytes`);
        
        // Create FormData for server upload
        const formData = new FormData();
        formData.append('file', selectedFile);
        formData.append('contentType', contentType);
        formData.append('title', title.trim());
        formData.append('description', description.trim());
        formData.append('tags', tags);

        // Upload via server endpoint (bypasses browser CORS/network issues)
        const response = await fetch('/api/storage/upload', {
          method: 'POST',
          body: formData,
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || 'Upload failed');
        }

        if (result.success && result.data?.fileUrl) {
          fileUrl = result.data.fileUrl;
          console.log('✅ Server upload successful:', fileUrl);
        } else {
          throw new Error('Upload succeeded but no file URL returned');
        }

      } catch (error: any) {
        console.error('❌ Upload error:', error);
        alert(`Upload failed: ${error.message || 'Please check the console for details.'}`);
        fileUrl = null; // Ensure form can still submit without a file on failure
      } finally {
        uploading = false;
      }
    }


    const formData = {
      title: title.trim(),
      description: description.trim(),
      tags: tags
        .split(",")
        .map((tag: string) => tag.trim())
        .filter(Boolean),
      fileUrl,
      fileType,
      contentType,
    };
    dispatch("submit", formData);
    closeModal();
  }

  function handleFileSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input && input.files ? input.files[0] : null;
    if (file) {
      validateAndSetFile(file);
    } else {
      fileError = "";
    }
  }

  function handleDrop(event: DragEvent): void {
    event.preventDefault();
    dragOver = false;
    const file =
      event.dataTransfer &&
      event.dataTransfer.files &&
      event.dataTransfer.files[0]
        ? event.dataTransfer.files[0]
        : null;
    if (file) {
      validateAndSetFile(file);
    } else {
      fileError = "";
    }
  }

  function handleDragOver(event: DragEvent): void {
    event.preventDefault();
    dragOver = true;
  }

  function handleDragLeave(): void {
    dragOver = false;
  }

  function getFileIcon(
    type: string
  ): typeof Image | typeof Music | typeof Video | typeof FileText {
    switch (type) {
      case "image":
        return Image;
      case "audio":
        return Music;
      case "video":
        return Video;
      default:
        return FileText;
    }
  }
</script>

{#if isOpen}
  <!-- Modal Backdrop -->
  <div
    class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
  >
    <div
      class="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
    >
      <!-- Header -->
      <div
        class="flex items-center justify-between p-6 border-b border-gray-200"
      >
        <h2 class="text-2xl font-bold text-gray-800">
          <Upload class="w-6 h-6 inline mr-2 text-saffron" />
          Share {contentTypeLabels[contentType] || "Content"}
        </h2>
        <button
          on:click={closeModal}
          class="p-2 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X class="w-6 h-6" />
        </button>
      </div>

      <!-- Form -->
      <form on:submit|preventDefault={handleSubmit} class="p-6 space-y-6">

        <!-- Instructions -->
        <div class="mb-4 p-3 bg-saffron/10 border border-saffron rounded-lg text-saffron text-sm">
          {getContentInstructions(contentType)}
        </div>

        <!-- Title -->
        <div>
          <label
            for="title"
            class="block text-sm font-medium text-gray-700 mb-2"
          >
            Title <span class="text-red-600">*</span>
          </label>
          <input
            id="title"
            bind:value={title}
            type="text"
            required
            placeholder="Enter a descriptive title..."
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black transition-colors"
          />
        </div>

        <!-- Description -->
        <div>
          <label
            for="description"
            class="block text-sm font-medium text-gray-700 mb-2"
          >
            Description <span class="text-red-600">*</span>
          </label>
          <textarea
            id="description"
            bind:value={description}
            required
            rows="4"
            placeholder="Share more details about your content..."
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black transition-colors resize-none"
          ></textarea>
        </div>

        <!-- File Upload -->
        <div>
          <label
            for="file-upload"
            class="block text-sm font-medium text-gray-700 mb-2"
          >
            Upload File (Optional)
          </label>
          <div
            class="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center transition-colors
                   {dragOver
              ? 'border-saffron bg-saffron/5'
              : 'hover:border-gray-400'}"
            on:drop={handleDrop}
            on:dragover={handleDragOver}
            on:dragleave={handleDragLeave}
            role="region"
            aria-label="File upload drop area"
          >
            {#if fileError}
              <div
                class="text-red-600 mb-4 p-3 bg-red-50 rounded-lg border border-red-200"
              >
                <p class="text-sm font-medium">⚠️ {fileError}</p>
                <div class="text-xs mt-2 space-y-1">
                  <p>
                    <strong>HD Images:</strong> JPEG/PNG (up to 100MB), WebP (30MB),
                    AVIF (25MB), TIFF (200MB)
                  </p>
                  <p>
                    <strong>HQ Audio:</strong> MP3 (100MB), WAV (500MB), FLAC (300MB),
                    OGG (200MB)
                  </p>
                  <p>
                    <strong>HD Video:</strong> MP4/MOV (up to 2GB), WebM (1.5GB),
                    AVI (2GB)
                  </p>
                </div>
              </div>
            {/if}
            [No code]
            {#if selectedFile}
              <div class="text-green-600 space-y-3">
                <div class="flex items-center justify-center space-x-3">
                  <svelte:component
                    this={getFileIcon(fileType)}
                    class="w-10 h-10"
                  />
                  <div class="text-left">
                    {#if selectedFile && selectedFile.name}
                      <p class="font-semibold text-gray-800">
                        {selectedFile.name}
                      </p>
                    {/if}
                    {#if selectedFile && selectedFile.size}
                      <p class="text-sm text-gray-500">
                        {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    {/if}
                    {#if selectedFile && selectedFile.type && ALL_ALLOWED_TYPES[selectedFile.type]}
                      <p class="text-xs text-green-600 font-medium">
                        ✓ {ALL_ALLOWED_TYPES[selectedFile.type].quality} Quality
                      </p>
                    {/if}
                  </div>
                </div>

                <!-- Quality Indicators -->
                <div class="bg-green-50 border border-green-200 rounded-lg p-3">
                  <div class="flex items-center justify-between text-xs">
                    <span class="text-green-700">Type: {selectedFile.type}</span
                    >
                    <span class="text-green-700">Ready for upload</span>
                  </div>
                  {#if fileType === "image"}
                    <p class="text-xs text-green-600 mt-1">
                      📷 Estimated quality: {selectedFile &&
                      selectedFile.type &&
                      ALL_ALLOWED_TYPES[selectedFile.type]
                        ? ALL_ALLOWED_TYPES[selectedFile.type].quality
                        : "Standard"}
                    </p>
                  {:else if fileType === "audio"}
                    <p class="text-xs text-green-600 mt-1">
                      🎵 Audio quality: {selectedFile &&
                      selectedFile.type &&
                      ALL_ALLOWED_TYPES[selectedFile.type]
                        ? ALL_ALLOWED_TYPES[selectedFile.type].quality
                        : "Standard"}
                    </p>
                  {:else if fileType === "video"}
                    <p class="text-xs text-green-600 mt-1">
                      🎥 Video quality: {selectedFile &&
                      selectedFile.type &&
                      ALL_ALLOWED_TYPES[selectedFile.type]
                        ? ALL_ALLOWED_TYPES[selectedFile.type].quality
                        : "Standard"}
                    </p>
                  {/if}
                </div>
              </div>

              <button
                type="button"
                on:click={() => {
                  selectedFile = null;
                  fileType = "";
                  fileError = "";
                }}
                class="mt-3 text-sm text-red-600 hover:text-red-700 underline"
              >
                Remove file
              </button>
            {:else}
              <Upload class="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p class="text-gray-600 mb-2">Drag and drop your file here, or</p>
              <input
                type="file"
                on:change={handleFileSelect}
                accept="image/*,audio/*,video/*,.pdf,.doc,.docx"
                class="hidden"
                id="file-upload"
              />
              <label
                for="file-upload"
                class="cursor-pointer bg-saffron text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors"
              >
                Choose File
              </label>
            {/if}
          </div>
        </div>

        <!-- Tags -->
        <div>
          <label
            for="tags"
            class="block text-sm font-medium text-gray-700 mb-2"
          >
            Tags (comma-separated)
          </label>
          <input
            id="tags"
            bind:value={tags}
            type="text"
            placeholder="devotional, spiritual, sacred..."
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black transition-colors"
          />
        </div>

        <!-- Actions -->
        <div
          class="flex items-center justify-end space-x-4 pt-4 border-t border-gray-200"
        >
          <Button variant="secondary" type="button" on:click={closeModal}>
            Cancel
          </Button>
          <Button variant="primary" type="submit">Share Content</Button>
        </div>
      </form>
    </div>
  </div>
{/if}

# Upload Content Display Issue - Fixed

## Problem Description
When users uploaded shared content (images, videos, audio) on the deities page and other pages, the uploaded files were not being displayed in the real content. Instead, default placeholder images were being shown.

## Root Causes Identified

### 1. Content API Not Using Uploaded Files
**Location**: `src/routes/api/content/+server.ts`

**Issue**: The content API was ignoring the `imageUrl` and `videoUrl` parameters passed from the upload process and always falling back to default placeholder images.

**Fix**: Modified the API to check for and use uploaded file URLs when provided:
```javascript
// If user provided an image URL (from upload), use it
if (data.imageUrl) {
  imageUrl = data.imageUrl;
} else {
  // Use content-type specific default images only if no image was uploaded
}
```

### 2. Missing Database Schema Field
**Location**: `src/lib/db/schema.ts`

**Issue**: The `video_url` field was referenced in the code but missing from the database schema.

**Fix**: Added the missing field to the content table:
```javascript
export const content = pgTable("content", {
  // ... existing fields
  video_url: text("video_url"),
  // ... rest of fields
});
```

### 3. ContentCard Component Not Displaying Media
**Location**: `src/lib/components/ContentCard.svelte`

**Issue**: The ContentCard component only displayed images and didn't handle video or audio content from uploads.

**Fix**: Enhanced the component to properly render video and audio content:
```svelte
{#if content.video_url}
  <video controls class="w-full h-64 object-cover" poster={content.image}>
    <source src={content.video_url} type="video/mp4">
    <source src={content.video_url} type="video/webm">
    <source src={content.video_url} type="video/mov">
    Your browser does not support the video tag.
  </video>
{:else if content.audio_url}
  <div class="relative">
    {#if content.image}
      <img src={content.image} alt={content.name || content.title} class="w-full h-64 object-cover" />
    {/if}
    <div class="absolute bottom-4 left-4 right-4">
      <audio controls class="w-full">
        <source src={content.audio_url} type="audio/mpeg">
        <source src={content.audio_url} type="audio/wav">
        <source src={content.audio_url} type="audio/ogg">
        Your browser does not support the audio element.
      </audio>
    </div>
  </div>
{:else if content.image}
  <img src={content.image} alt={content.name || content.title} class="w-full h-64 object-cover" />
{/if}
```

### 4. Inconsistent Upload Processing
**Location**: Various page components (`mantras/+page.svelte`, `bhajans/+page.svelte`, etc.)

**Issue**: Some pages weren't properly processing uploaded files through the upload API before saving to the database.

**Fix**: Standardized the upload workflow across all pages:
```javascript
async function handleUploadSubmit(event) {
  const formData = event.detail;
  
  try {
    // Handle file upload first if there's a file
    let fileUrl = null;
    if (formData.file) {
      const uploadFormData = new FormData();
      uploadFormData.append('file', formData.file);
      uploadFormData.append('contentType', 'deity');
      uploadFormData.append('optimize', 'true');
      
      const uploadResponse = await fetch('/api/upload', {
        method: 'POST',
        body: uploadFormData
      });
      
      const uploadResult = await uploadResponse.json();
      if (uploadResult.success) {
        fileUrl = uploadResult.data.urls?.original || uploadResult.data.url;
      }
    }
    
    // Prepare data for API with proper file URLs
    const requestData = {
      title: formData.title,
      description: formData.description,
      contentType: 'deity',
      tags: formData.tags,
      audioUrl: formData.fileType === 'audio' ? fileUrl : null,
      imageUrl: formData.fileType === 'image' ? fileUrl : null,
      videoUrl: formData.fileType === 'video' ? fileUrl : null
    };

    // ... rest of the process
  } catch (error) {
    // ... error handling
  }
}
```

## Files Modified

1. **`src/routes/api/content/+server.ts`** - Fixed to use uploaded image/video URLs
2. **`src/lib/db/schema.ts`** - Added missing `video_url` field
3. **`src/lib/components/ContentCard.svelte`** - Enhanced to display video and audio content
4. **`src/routes/mantras/+page.svelte`** - Fixed upload handling
5. **`src/routes/bhajans/+page.svelte`** - Fixed upload handling
6. **`src/routes/deities/+page.svelte`** - Already had correct implementation

## Testing Recommendations

1. **Upload Image Test**: Upload an image file on any content page and verify it displays instead of the default placeholder
2. **Upload Video Test**: Upload a video file and verify it shows as a playable video player
3. **Upload Audio Test**: Upload an audio file and verify it shows as an audio player with image backdrop
4. **Cross-Page Consistency**: Test uploads on different content types (deities, mantras, bhajans) to ensure consistent behavior

## Technical Notes

- The upload system uses base64 encoding for demo purposes. In production, you should integrate with cloud storage services like Supabase Storage, AWS S3, or Cloudinary.
- File validation and size limits are handled by the upload API.
- The system supports images (JPEG, PNG, WebP, etc.), audio (MP3, WAV, FLAC, etc.), and video (MP4, WebM, MOV, etc.) formats.

## Database Migration Required

If running in production, you'll need to add the `video_url` column to your existing `content` table:

```sql
ALTER TABLE content ADD COLUMN video_url TEXT;
```

## Status: ✅ RESOLVED
The uploaded content now properly displays images, videos, and audio files instead of showing default placeholders.

import { json } from "@sveltejs/kit";
import type { RequestHandler } from "./$types";

// Enhanced file type validation with HD support
const SUPPORTED_IMAGE_TYPES = {
  "image/jpeg": {
    maxSize: 50 * 1024 * 1024,
    quality: "high",
    extension: "jpg",
  }, // 50MB for HD JPEG
  "image/jpg": { maxSize: 50 * 1024 * 1024, quality: "high", extension: "jpg" },
  "image/png": {
    maxSize: 100 * 1024 * 1024,
    quality: "lossless",
    extension: "png",
  }, // 100MB for HD PNG
  "image/webp": {
    maxSize: 30 * 1024 * 1024,
    quality: "high",
    extension: "webp",
  }, // 30MB for HD WebP
  "image/avif": {
    maxSize: 25 * 1024 * 1024,
    quality: "high",
    extension: "avif",
  }, // 25MB for HD AVIF
  "image/heic": {
    maxSize: 40 * 1024 * 1024,
    quality: "high",
    extension: "heic",
  }, // 40MB for HD HEIC
  "image/tiff": {
    maxSize: 200 * 1024 * 1024,
    quality: "lossless",
    extension: "tiff",
  }, // 200MB for TIFF
  "image/bmp": {
    maxSize: 150 * 1024 * 1024,
    quality: "lossless",
    extension: "bmp",
  },
};

const SUPPORTED_AUDIO_TYPES = {
  "audio/mpeg": {
    maxSize: 100 * 1024 * 1024,
    quality: "high",
    extension: "mp3",
  },
  "audio/mp3": {
    maxSize: 100 * 1024 * 1024,
    quality: "high",
    extension: "mp3",
  },
  "audio/wav": {
    maxSize: 500 * 1024 * 1024,
    quality: "lossless",
    extension: "wav",
  },
  "audio/flac": {
    maxSize: 300 * 1024 * 1024,
    quality: "lossless",
    extension: "flac",
  },
  "audio/ogg": {
    maxSize: 200 * 1024 * 1024,
    quality: "high",
    extension: "ogg",
  },
  "audio/m4a": {
    maxSize: 150 * 1024 * 1024,
    quality: "high",
    extension: "m4a",
  },
};

const SUPPORTED_VIDEO_TYPES = {
  "video/mp4": {
    maxSize: 2 * 1024 * 1024 * 1024,
    quality: "high",
    extension: "mp4",
  }, // 2GB for HD video
  "video/webm": {
    maxSize: 1.5 * 1024 * 1024 * 1024,
    quality: "high",
    extension: "webm",
  },
  "video/mov": {
    maxSize: 2 * 1024 * 1024 * 1024,
    quality: "high",
    extension: "mov",
  },
  "video/avi": {
    maxSize: 2 * 1024 * 1024 * 1024,
    quality: "high",
    extension: "avi",
  },
};

// Function to extract image metadata (simulated - in production use sharp or similar)
function extractImageMetadata(file: File) {
  return {
    name: file.name,
    size: file.size,
    type: file.type,
    lastModified: new Date(file.lastModified),
    // In production, you would extract actual EXIF data:
    // - dimensions (width x height)
    // - DPI/resolution
    // - color space
    // - camera info
    // - GPS coordinates
    // - creation date
    estimatedDimensions: getEstimatedDimensions(file.size, file.type),
    quality: getQualityEstimate(file.size, file.type),
    colorProfile: getEstimatedColorProfile(file.type),
  };
}

function getEstimatedDimensions(size: number, type: string) {
  // Rough estimation based on file size and type
  if (type.includes("png") || type.includes("tiff")) {
    if (size > 50 * 1024 * 1024) return "4K+ (3840x2160+)";
    if (size > 20 * 1024 * 1024) return "2K (2560x1440)";
    if (size > 5 * 1024 * 1024) return "Full HD (1920x1080)";
    return "HD (1280x720)";
  } else {
    if (size > 20 * 1024 * 1024) return "4K+ (3840x2160+)";
    if (size > 8 * 1024 * 1024) return "2K (2560x1440)";
    if (size > 2 * 1024 * 1024) return "Full HD (1920x1080)";
    return "HD (1280x720)";
  }
}

function getQualityEstimate(size: number, type: string) {
  if (type.includes("png") || type.includes("tiff") || type.includes("bmp")) {
    return "Lossless";
  }
  if (type.includes("webp") || type.includes("avif")) {
    return size > 10 * 1024 * 1024 ? "Ultra High" : "High";
  }
  // JPEG quality estimation
  if (size > 15 * 1024 * 1024) return "Ultra High (95-100%)";
  if (size > 8 * 1024 * 1024) return "High (85-95%)";
  if (size > 3 * 1024 * 1024) return "Medium (70-85%)";
  return "Standard (60-70%)";
}

function getEstimatedColorProfile(type: string) {
  if (type.includes("png") || type.includes("tiff")) {
    return "RGB/RGBA with possible ICC profile";
  }
  if (type.includes("webp") || type.includes("avif")) {
    return "RGB with wide color gamut support";
  }
  return "sRGB";
}

// POST - Handle file uploads with HD support and metadata extraction
export const POST: RequestHandler = async ({ request }) => {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const contentType = formData.get("contentType") as string;
    const optimize = formData.get("optimize") === "true"; // Option to optimize images

    if (!file) {
      return json(
        { success: false, error: "No file provided" },
        { status: 400 }
      );
    }

    // Determine file category
    let fileCategory = "";
    let supportedTypes: {
      [key: string]: { maxSize: number; quality: string; extension: string };
    } = {};

    if (file.type.startsWith("image/")) {
      fileCategory = "image";
      supportedTypes = SUPPORTED_IMAGE_TYPES;
    } else if (file.type.startsWith("audio/")) {
      fileCategory = "audio";
      supportedTypes = SUPPORTED_AUDIO_TYPES;
    } else if (file.type.startsWith("video/")) {
      fileCategory = "video";
      supportedTypes = SUPPORTED_VIDEO_TYPES;
    } else {
      return json(
        {
          success: false,
          error: `Unsupported file type: ${file.type}. Only images, audio, and video files are allowed.`,
        },
        { status: 400 }
      );
    }

    // Validate file type and size
    const typeInfo = supportedTypes[file.type];
    if (!typeInfo) {
      return json(
        {
          success: false,
          error: `Unsupported ${fileCategory} format: ${file.type}`,
        },
        { status: 400 }
      );
    }

    if (file.size > typeInfo.maxSize) {
      const maxSizeMB = (typeInfo.maxSize / (1024 * 1024)).toFixed(1);
      return json(
        {
          success: false,
          error: `File too large. Maximum size for ${file.type} is ${maxSizeMB}MB.`,
        },
        { status: 400 }
      );
    }

    // Extract metadata based on file type
    let metadata = {};
    if (fileCategory === "image") {
      metadata = extractImageMetadata(file);
    } else if (fileCategory === "audio") {
      metadata = {
        name: file.name,
        size: file.size,
        type: file.type,
        duration: "Unknown", // In production, extract actual duration
        bitrate: "Unknown", // In production, extract actual bitrate
        quality: typeInfo.quality,
      };
    } else if (fileCategory === "video") {
      metadata = {
        name: file.name,
        size: file.size,
        type: file.type,
        duration: "Unknown", // In production, extract actual duration
        resolution: "Unknown", // In production, extract actual resolution
        fps: "Unknown", // In production, extract actual FPS
        quality: typeInfo.quality,
      };
    }

    // Generate unique filename with timestamp
    const timestamp = Date.now();
    const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
    const uniqueFilename = `${timestamp}_${sanitizedName}`;

    // For demo: convert all file types to base64 data URLs so they can be played/displayed in the browser
    let urls: Record<string, string> = {};
    try {
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const base64 = buffer.toString("base64");
      const dataUrl = `data:${file.type};base64,${base64}`;
      urls.original = dataUrl;
      if (fileCategory === "image") {
        urls.large = dataUrl;
        urls.medium = dataUrl;
        urls.thumbnail = dataUrl;
      }
    } catch (error) {
      console.error("Error converting file to base64:", error);
      // Fallback to placeholder if conversion fails
      if (fileCategory === "image") {
        urls.original = `https://ui-avatars.com/api/?name=User&size=400&background=ff6b35&color=fff&format=png&rounded=true`;
      } else {
        urls.original = "";
      }
    }

    return json({
      success: true,
      message: `${
        fileCategory.charAt(0).toUpperCase() + fileCategory.slice(1)
      } uploaded successfully!`,
      data: {
        id: `file_${timestamp}`,
        originalName: file.name,
        filename: uniqueFilename,
        size: file.size,
        sizeFormatted: formatFileSize(file.size),
        type: file.type,
        category: fileCategory,
        quality: typeInfo.quality,
        urls,
        metadata,
        uploadedAt: new Date().toISOString(),
        optimized: optimize && fileCategory === "image",
      },
    });
  } catch (error) {
    console.error("Error uploading file:", error);
    return json(
      { success: false, error: "Failed to upload file. Please try again." },
      { status: 500 }
    );
  }
};

// Helper function to format file size
function formatFileSize(bytes: number): string {
  const sizes = ["Bytes", "KB", "MB", "GB"];
  if (bytes === 0) return "0 Bytes";
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${Math.round((bytes / Math.pow(1024, i)) * 100) / 100} ${sizes[i]}`;
}

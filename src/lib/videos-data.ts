'use client';

export const getYouTubeId = (urlOrIframe: string): string | null => {
  if (!urlOrIframe) return null;

  let url = urlOrIframe;

  // Check if the input is an iframe and extract the src URL
  if (url.trim().startsWith('<iframe')) {
    const srcMatch = url.match(/src="([^"]+)"/);
    if (srcMatch && srcMatch[1]) {
      url = srcMatch[1];
    } else {
      return null; // Invalid iframe without src
    }
  }

  // Now, try to get the ID from the URL (which might have been extracted from the iframe or a direct URL)
  // Handles:
  // - https://www.youtube.com/embed/VIDEO_ID
  // - https://www.youtube.com/watch?v=VIDEO_ID
  // - https://youtu.be/VIDEO_ID
  // - and variations with query params
  const regExp = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?/\s]{11})/;
  const match = url.match(regExp);

  return match ? match[1] : null;
};

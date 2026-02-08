'use client';

export const getYouTubeId = (url: string): string | null => {
  if (!url) return null;
  const regExp = /^https?:\/\/(?:www\.)?youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/;
  const match = url.match(regExp);
  return (match && match[1]) ? match[1] : null;
};

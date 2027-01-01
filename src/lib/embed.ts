import type { EmbedType } from '@/types/database';

export interface ParsedEmbed {
  embedUrl: string;
  embedType: EmbedType;
  videoId?: string;
}

/**
 * Converts any pasted video link (YouTube watch/shorts/youtu.be, Vimeo, Google Drive,
 * direct .mp4, or raw iframe src) into a safe, kid-friendly embed URL.
 */
export function parseEmbedUrl(rawInput: string): ParsedEmbed {
  const input = rawInput.trim();
  if (!input) {
    return { embedUrl: '', embedType: 'iframe' };
  }

  // Extract src if the friend pasted an entire <iframe src="...">...</iframe> snippet
  let url = input;
  const iframeSrcMatch = input.match(/src=["']([^"']+)["']/i);
  if (iframeSrcMatch?.[1]) {
    url = iframeSrcMatch[1];
  }

  // YouTube (watch, youtu.be, shorts, embed)
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  if (ytMatch?.[1]) {
    const id = ytMatch[1];
    // Use youtube-nocookie.com with rel=0 to minimize distractions for kids
    return {
      embedUrl: `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&playsinline=1`,
      embedType: 'youtube',
      videoId: id,
    };
  }

  // Vimeo
  const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch?.[1]) {
    return {
      embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}?title=0&byline=0&portrait=0`,
      embedType: 'vimeo',
      videoId: vimeoMatch[1],
    };
  }

  // Google Drive share link -> preview embed
  const driveMatch = url.match(/drive\.google\.com\/file\/d\/([^/]+)/);
  if (driveMatch?.[1]) {
    return {
      embedUrl: `https://drive.google.com/file/d/${driveMatch[1]}/preview`,
      embedType: 'iframe',
    };
  }

  // Direct video file (e.g. Cloudflare R2 .mp4 / .webm)
  if (/\.(mp4|webm|m3u8)(\?.*)?$/i.test(url)) {
    return {
      embedUrl: url,
      embedType: 'direct_video',
    };
  }

  return {
    embedUrl: url,
    embedType: 'iframe',
  };
}

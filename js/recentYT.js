const CHANNEL_ID = 'UC1o6fVUo5Rgc9IduQnQjbKA';
const CACHE_KEY = 'rudeoff_recent_yt_ids_no_shorts';

const YT_HOST = 'www' + '.' + 'youtube-nocookie.com';
const FEED_HOST = 'www' + '.' + 'youtube.com';
const PROXY_HOST = 'api' + '.' + 'rss2json.com';

const YT_EMBED_BASE = ['https:/', YT_HOST, 'embed', ''].join('/');
const YT_FEED_URL = ['https:/', FEED_HOST, 'feeds', 'videos.xml?channel_id=' + CHANNEL_ID].join('/');
const RSS_PROXY_URL = ['https:/', PROXY_HOST, 'v1', 'api.json?rss_url=' + encodeURIComponent(YT_FEED_URL)].join('/');

function applyYouTubeEmbeds(videoIds) {
  if (!Array.isArray(videoIds) || videoIds.length < 2) return;
  const frame0 = document.getElementById('youtube_video-0');
  const frame1 = document.getElementById('youtube_video-1');

  if (frame0 && videoIds[0]) {
    frame0.src = YT_EMBED_BASE + videoIds[0];
  }
  if (frame1 && videoIds[1]) {
    frame1.src = YT_EMBED_BASE + videoIds[1];
  }
}

function isShort(item) {
  const link = (item.link || '').toLowerCase();
  const title = (item.title || '').toLowerCase();
  return link.includes('/shorts/') || title.includes('#shorts');
}

async function loadRecentYouTube() {
  localStorage.removeItem('rudeoff_recent_yt_ids_v3');

  try {
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY));
    if (Array.isArray(cached) && cached.length >= 2) {
      applyYouTubeEmbeds(cached);
    }
  } catch (_) {}

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);

  try {
    const res = await fetch(RSS_PROXY_URL, { signal: controller.signal });
    clearTimeout(timer);

    if (!res.ok) return;
    const data = await res.json();

    if (data && data.status === 'ok' && Array.isArray(data.items)) {
      const freshIds = data.items
        .filter((item) => !isShort(item))
        .slice(0, 2)
        .map((item) => {
          if (item.guid && item.guid.includes(':')) {
            return item.guid.split(':').pop();
          }
          try {
            return new URL(item.link).searchParams.get('v');
          } catch (_) {
            return null;
          }
        })
        .filter(Boolean);

      if (freshIds.length >= 2) {
        localStorage.setItem(CACHE_KEY, JSON.stringify(freshIds));
        applyYouTubeEmbeds(freshIds);
      }
    }
  } catch (_) {}
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', loadRecentYouTube);
} else {
  loadRecentYouTube();
}

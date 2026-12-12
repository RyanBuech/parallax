document.addEventListener("DOMContentLoaded", function () {
  var wrapper = document.querySelector(".instagramborder");
  var twBox = document.querySelector(".twitterborder");
  if (!wrapper) return;

  var handle = "rudeofff";
  var subtitleText = "@rudeofff";
  var CACHE_KEY = "rudeoff_recent_ig_post_v3";

  var igHost = "www" + "." + "instagram.com";
  var profileUrl = ["https:/", igHost, handle, ""].join("/");

  // Wired directly to your active rss.app JSON feed
  var feedUrl = "https://rss.app/feeds/v1.1/SvOmkxVk0rWt0bYL.json";

  var fallbackPost = {
    postUrl: ["https:/", igHost, "p", "Bzy-ZPJhIWg", ""].join("/"),
    thumbUrl: ["https:/", igHost, "p", "Bzy-ZPJhIWg", "media", "?size=l"].join("/"),
    avatarUrl: "",
    caption: "Crown of Ease jebait...",
    isVideo: true
  };

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function extractThumb(item) {
    if (item.image) return item.image;
    if (Array.isArray(item.attachments)) {
      for (var i = 0; i < item.attachments.length; i++) {
        var att = item.attachments[i];
        if (att && att.url && /\.(jpg|jpeg|png|webp)/i.test(att.url)) {
          return att.url;
        }
      }
    }
    if (item.content_html) {
      var imgMatch = item.content_html.match(/<img[^>]+src=["']([^"']+)["']/i);
      if (imgMatch) return imgMatch[1];
    }
    return fallbackPost.thumbUrl;
  }

  function extractAvatar(json, latest) {
    if (json && json.icon) return json.icon;
    if (json && json.favicon) return json.favicon;
    if (latest && Array.isArray(latest.authors) && latest.authors[0] && latest.authors[0].avatar) {
      return latest.authors[0].avatar;
    }
    if (json && Array.isArray(json.authors) && json.authors[0] && json.authors[0].avatar) {
      return json.authors[0].avatar;
    }
    return "";
  }

  function renderInstagramCard(post) {
    var data = post && post.postUrl ? post : fallbackPost;

    // Avatar: uses your live Instagram icon if available, otherwise falls back to the "R" badge
    var avatarInner = data.avatarUrl
      ? '<img src="' + escapeHtml(data.avatarUrl) + '" alt="' + handle + '" style="width:100%;height:100%;border-radius:50%;object-fit:cover;display:block;" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\';">' +
        '<div style="width:100%;height:100%;border-radius:50%;background:#181818;display:none;align-items:center;justify-content:center;font-weight:bold;font-size:14px;">R</div>'
      : '<div style="width:100%;height:100%;border-radius:50%;background:#181818;display:flex;align-items:center;justify-content:center;font-weight:bold;font-size:14px;">R</div>';

    // Play button overlay for Reels & videos
    var playBadge = data.isVideo
      ? '<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0.18);pointer-events:none;">' +
          '<div style="width:54px;height:54px;border-radius:50%;background:rgba(0,0,0,0.65);border:2px solid #ffffff;display:flex;align-items:center;justify-content:center;">' +
            '<div style="width:0;height:0;border-top:10px solid transparent;border-bottom:10px solid transparent;border-left:16px solid #ffffff;margin-left:4px;"></div>' +
          '</div>' +
        '</div>'
      : "";

    wrapper.style.backgroundColor = "#000000";
    wrapper.innerHTML =
      '<div style="width:100%;height:100%;background:#000000;color:#ffffff;font-family:\'Work Sans\',Arial,sans-serif;display:flex;flex-direction:column;justify-content:space-between;text-align:left;padding:14px 16px;box-sizing:border-box;">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;flex-shrink:0;">' +
          '<a href="' + profileUrl + '" target="_blank" rel="noopener" style="display:flex;align-items:center;gap:10px;text-decoration:none;color:#ffffff;">' +
            '<div style="width:36px;height:36px;border-radius:50%;background:linear-gradient(45deg,#f09433,#e6683c,#dc2743,#cc2366,#bc1888);padding:2px;box-sizing:border-box;overflow:hidden;">' +
              avatarInner +
            '</div>' +
            '<div>' +
              '<div style="font-size:14px;font-weight:700;line-height:1.2;">' + handle + '</div>' +
              '<div style="font-size:12px;color:#a8a8a8;">' + subtitleText + '</div>' +
            '</div>' +
          '</a>' +
          '<a href="' + profileUrl + '" target="_blank" rel="noopener" style="background:#0095f6;color:#ffffff;text-decoration:none;font-size:12px;font-weight:600;padding:6px 12px;border-radius:6px;">View profile</a>' +
        '</div>' +
        '<a href="' + escapeHtml(data.postUrl) + '" target="_blank" rel="noopener" style="position:relative;display:block;width:100%;flex:1 1 auto;min-height:180px;background:#111111;border-radius:8px;overflow:hidden;text-decoration:none;">' +
          '<img src="' + escapeHtml(data.thumbUrl) + '" alt="' + handle + ' Instagram post" style="width:100%;height:100%;object-fit:cover;display:block;">' +
          playBadge +
        '</a>' +
        '<div style="margin-top:10px;flex-shrink:0;">' +
          '<div style="font-size:13px;color:#e0e0e0;margin-bottom:10px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">' +
            '<strong style="color:#ffffff;">' + handle + '</strong> ' + escapeHtml(data.caption) +
          '</div>' +
          '<a href="' + escapeHtml(data.postUrl) + '" target="_blank" rel="noopener" style="display:block;width:100%;text-align:center;padding:8px 0;border:1px solid #363636;border-radius:999px;color:#e1306c;text-decoration:none;font-size:13px;font-weight:600;">View on Instagram</a>' +
        '</div>' +
      '</div>';

    syncInstagramHeight();
  }

  function syncInstagramHeight() {
    if (!twBox || !wrapper) return;
    if (window.innerWidth > 1140 && twBox.offsetHeight > 200) {
      wrapper.style.height = twBox.offsetHeight + "px";
    } else {
      wrapper.style.removeProperty("height");
    }
  }

  // 1. Render cached or fallback post immediately
  try {
    var cached = JSON.parse(localStorage.getItem(CACHE_KEY));
    renderInstagramCard(cached || fallbackPost);
  } catch (_) {
    renderInstagramCard(fallbackPost);
  }

  // 2. Fetch latest post or Reel from rss.app JSON feed
  fetch(feedUrl)
    .then(function (res) { return res.ok ? res.json() : null; })
    .then(function (json) {
      if (!json || !Array.isArray(json.items) || json.items.length === 0) return;

      var items = json.items.slice().sort(function (a, b) {
        return new Date(b.date_published || 0) - new Date(a.date_published || 0);
      });

      var latest = items[0];
      var postUrl = latest.url || fallbackPost.postUrl;
      var thumbUrl = extractThumb(latest);
      var avatarUrl = extractAvatar(json, latest);
      var rawText = (latest.title || latest.content_text || "").trim();

      var hasVideoAttachment = Array.isArray(latest.attachments) && latest.attachments.some(function (att) {
        return att && att.mime_type && att.mime_type.indexOf("video/") === 0;
      });

      var isVideo =
        postUrl.indexOf("/reel/") !== -1 ||
        postUrl.indexOf("/tv/") !== -1 ||
        hasVideoAttachment ||
        (latest.content_html || "").indexOf("<video") !== -1 ||
        (latest.content_html || "").toLowerCase().indexOf("reel") !== -1;

      var freshPost = {
        postUrl: postUrl,
        thumbUrl: thumbUrl,
        avatarUrl: avatarUrl,
        caption: rawText,
        isVideo: isVideo
      };

      localStorage.setItem(CACHE_KEY, JSON.stringify(freshPost));
      renderInstagramCard(freshPost);
    })
    .catch(function (err) {
      console.warn("Instagram feed fetch failed:", err);
    });

  window.addEventListener("resize", syncInstagramHeight);
  window.addEventListener("load", syncInstagramHeight);
  if (twBox && typeof ResizeObserver !== "undefined") {
    new ResizeObserver(syncInstagramHeight).observe(twBox);
  }
  setTimeout(syncInstagramHeight, 500);
  setTimeout(syncInstagramHeight, 1500);
});

document.addEventListener("DOMContentLoaded", function () {
  var wrapper = document.querySelector(".twitterborder");
  var frame = document.getElementById("x-tweet-frame");
  if (!wrapper || !frame) return;

  var username = "rudeofff";
  var fallbackTweetId = "2035544236737605633";
  var host = "https://platform." + "twitter.com";

  function loadTweet(tweetId) {
    frame.src = host + "/embed/Tweet.html?id=" + tweetId + "&theme=dark";
  }

  function extractTweetId(item) {
    var haystack = (item.link || "") + " " + (item.guid || "") + " " + (item.description || "");
    var match = haystack.match(/(?:x\.com|twitter\.com)\/[^/]+\/status\/(\d+)/i);
    return match ? match[1] : null;
  }

  // Google News Search RSS Workaround targeting X status URLs
  var query = encodeURIComponent("site:x.com" + username + "/status OR site:twitter.com" + username + "/status");
  var googleNewsRss = "https://news." + "google.com" + query + "&hl=en-US&gl=US&ceid=US:en";
  var proxyUrl = "https://api." + "rss2json.com" + encodeURIComponent(googleNewsRss);

  fetch(proxyUrl)
    .then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    })
    .then(function (data) {
      if (data.status !== "ok" || !Array.isArray(data.items) || data.items.length === 0) {
        loadTweet(fallbackTweetId);
        return;
      }

      // Sort newest first since Google News RSS isn't strictly chronological
      var sortedItems = data.items.slice().sort(function (a, b) {
        return new Date(b.pubDate) - new Date(a.pubDate);
      });

      for (var i = 0; i < sortedItems.length; i++) {
        var foundId = extractTweetId(sortedItems[i]);
        if (foundId) {
          loadTweet(foundId);
          return;
        }
      }

      loadTweet(fallbackTweetId);
    })
    .catch(function (err) {
      console.warn("Google News X feed fetch failed, using fallback tweet:", err);
      loadTweet(fallbackTweetId);
    });

  function scaleX() {
    var innerWidth = wrapper.clientWidth;
    if (innerWidth > 0 && innerWidth < 521) {
      var scale = innerWidth / 521;
      frame.style.setProperty("width", "521px", "important");
      frame.style.setProperty("height", "503px", "important");
      frame.style.setProperty("transform", "scale(" + scale + ")", "important");
      frame.style.setProperty("transform-origin", "top left", "important");
    } else {
      frame.style.removeProperty("transform");
      frame.style.setProperty("width", "100%", "important");
      frame.style.setProperty("height", "100%", "important");
    }
  }

  scaleX();
  new ResizeObserver(scaleX).observe(wrapper);
});

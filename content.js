(() => {
  const EXTENSION_NAME = "Twitter AutoLike";
  const LIKE_DELAY_MS = 800;
  const DEBOUNCE_MS = 500;
  const MAX_CACHED_TWEETS = 1000;

  let isEnabled = true;
  let username = "";
  const likedTweets = new Set();
  let debounceTimer = null;

  function log(message, type = "info") {
    const prefix = `[${EXTENSION_NAME}]`;
    if (type === "error") {
      console.error(prefix, message);
    } else {
      console.log(prefix, message);
    }
  }

  function loadSettings() {
    if (typeof chrome !== "undefined" && chrome.storage) {
      chrome.storage.sync.get(["enabled", "username"], (result) => {
        isEnabled = result.enabled !== false;
        username = (result.username || "").toLowerCase().trim();
        log(`Loaded settings - Enabled: ${isEnabled}, Username: @${username}`);
        if (username) {
          processVisibleTweets();
        }
      });

      chrome.storage.onChanged.addListener((changes) => {
        if (changes.enabled) {
          isEnabled = changes.enabled.newValue;
          log(`Status changed: ${isEnabled ? "Enabled" : "Disabled"}`);
        }
        if (changes.username) {
          username = (changes.username.newValue || "").toLowerCase().trim();
          log(`Username changed to: @${username}`);
          if (username) {
            processVisibleTweets();
          }
        }
      });
    }
  }

  function cleanupCache() {
    if (likedTweets.size > MAX_CACHED_TWEETS) {
      const toRemove = likedTweets.size - MAX_CACHED_TWEETS;
      const iterator = likedTweets.values();
      for (let i = 0; i < toRemove; i++) {
        likedTweets.delete(iterator.next().value);
      }
      log(`Cleaned up ${toRemove} old entries from cache`);
    }
  }

  function isMyTweet(tweet) {
    const allLinks = tweet.querySelectorAll('a[role="link"]');
    
    for (const link of allLinks) {
      const href = link.getAttribute("href");
      if (!href) continue;
      
      const normalizedHref = href.toLowerCase();
      if (
        normalizedHref === `/${username}` ||
        normalizedHref === `/${username}/` ||
        normalizedHref.startsWith(`/${username}/status/`)
      ) {
        const isInUserNameArea = link.closest('[data-testid="User-Name"]');
        if (isInUserNameArea) {
          return true;
        }
      }
    }

    const userNameDiv = tweet.querySelector('[data-testid="User-Name"]');
    if (userNameDiv) {
      const text = userNameDiv.textContent.toLowerCase();
      if (text.includes(`@${username}`)) {
        return true;
      }
    }

    return false;
  }

  function isAlreadyLiked(tweet) {
    const unlikeButton = tweet.querySelector('button[data-testid="unlike"]');
    return unlikeButton !== null;
  }

  function getTweetId(tweet) {
    const statusLink = tweet.querySelector('a[href*="/status/"]');
    if (!statusLink) return null;

    const match = statusLink.href.match(/\/status\/(\d+)/);
    return match ? match[1] : null;
  }

  function likeTweet(tweet, tweetId) {
    const likeButton = tweet.querySelector('button[data-testid="like"]');

    if (!likeButton) {
      log(`Like button not found for tweet ${tweetId}`, "error");
      return false;
    }

    if (isAlreadyLiked(tweet)) {
      log(`Tweet ${tweetId} already liked, skipping`);
      likedTweets.add(tweetId);
      return false;
    }

    try {
      likeButton.click();
      log(`Liked tweet ${tweetId}`);
      return true;
    } catch (error) {
      log(`Failed to like tweet ${tweetId}: ${error.message}`, "error");
      return false;
    }
  }

  function processVisibleTweets() {
    if (!isEnabled || !username) {
      log(`Skipping - Enabled: ${isEnabled}, Username: "${username}"`);
      return;
    }

    const tweets = document.querySelectorAll('article[data-testid="tweet"]');
    log(`Found ${tweets.length} tweets on page`);

    tweets.forEach((tweet) => {
      const isMine = isMyTweet(tweet);
      const tweetId = getTweetId(tweet);
      
      if (!isMine) return;
      if (!tweetId) return;
      if (likedTweets.has(tweetId)) return;

      if (isAlreadyLiked(tweet)) {
        likedTweets.add(tweetId);
        log(`Tweet ${tweetId} already liked`);
        return;
      }

      log(`Found my tweet: ${tweetId}, will like it`);
      likedTweets.add(tweetId);

      setTimeout(() => {
        if (document.contains(tweet)) {
          likeTweet(tweet, tweetId);
        }
      }, LIKE_DELAY_MS + Math.random() * 300);
    });

    cleanupCache();
  }

  function debouncedProcess() {
    if (debounceTimer) {
      clearTimeout(debounceTimer);
    }
    debounceTimer = setTimeout(processVisibleTweets, DEBOUNCE_MS);
  }

  function init() {
    loadSettings();

    const observer = new MutationObserver(() => {
      debouncedProcess();
    });

    if (document.body) {
      observer.observe(document.body, {
        childList: true,
        subtree: true,
      });
    } else {
      document.addEventListener("DOMContentLoaded", () => {
        observer.observe(document.body, {
          childList: true,
          subtree: true,
        });
      });
    }

    setTimeout(processVisibleTweets, 2000);

    log(`Initialized, waiting for settings...`);
  }

  init();
})();

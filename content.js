(() => {
  const EXTENSION_NAME = "Twitter AutoLike";
  const DEFAULT_USERNAME = "";
  const LIKE_DELAY_MS = 800;
  const DEBOUNCE_MS = 500;
  const MAX_CACHED_TWEETS = 1000;

  let isEnabled = true;
  let username = DEFAULT_USERNAME;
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
        username = result.username || DEFAULT_USERNAME;
        log(`Loaded settings - Enabled: ${isEnabled}, Username: @${username}`);
      });

      chrome.storage.onChanged.addListener((changes) => {
        if (changes.enabled) {
          isEnabled = changes.enabled.newValue;
          log(`Status changed: ${isEnabled ? "Enabled" : "Disabled"}`);
        }
        if (changes.username) {
          username = changes.username.newValue || DEFAULT_USERNAME;
          log(`Username changed to: @${username}`);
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
    const authorLink = tweet.querySelector(
      'div[data-testid="User-Name"] a[role="link"]'
    );
    if (!authorLink) return false;

    const href = authorLink.getAttribute("href");
    return href === `/${username}` || href === `/${username}/`;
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
    if (!isEnabled || !username) return;

    const tweets = document.querySelectorAll('article[data-testid="tweet"]');

    tweets.forEach((tweet) => {
      if (!isMyTweet(tweet)) return;

      const tweetId = getTweetId(tweet);
      if (!tweetId) return;

      if (likedTweets.has(tweetId)) return;

      if (isAlreadyLiked(tweet)) {
        likedTweets.add(tweetId);
        return;
      }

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

    const observer = new MutationObserver((mutations) => {
      const hasNewTweets = mutations.some((mutation) =>
        Array.from(mutation.addedNodes).some(
          (node) =>
            node.nodeType === 1 &&
            (node.matches?.('article[data-testid="tweet"]') ||
              node.querySelector?.('article[data-testid="tweet"]'))
        )
      );

      if (hasNewTweets) {
        debouncedProcess();
      }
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

    setTimeout(processVisibleTweets, 1000);

    log(`Initialized for @${username}`);
  }

  init();
})();

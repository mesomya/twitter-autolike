document.addEventListener("DOMContentLoaded", () => {
  const enabledToggle = document.getElementById("enabled");
  const usernameInput = document.getElementById("username");
  const saveBtn = document.getElementById("save");
  const status = document.getElementById("status");

  chrome.storage.sync.get(["enabled", "username"], (result) => {
    enabledToggle.checked = result.enabled !== false;
    usernameInput.value = result.username || "somyatwts";
  });

  saveBtn.addEventListener("click", () => {
    const username = usernameInput.value.trim().replace("@", "");

    if (!username) {
      status.textContent = "Please enter a username";
      status.style.color = "#e0245e";
      status.classList.add("show");
      setTimeout(() => status.classList.remove("show"), 2000);
      return;
    }

    chrome.storage.sync.set(
      {
        enabled: enabledToggle.checked,
        username: username,
      },
      () => {
        status.textContent = "Settings saved!";
        status.style.color = "#17bf63";
        status.classList.add("show");
        setTimeout(() => status.classList.remove("show"), 2000);
      }
    );
  });

  enabledToggle.addEventListener("change", () => {
    chrome.storage.sync.set({ enabled: enabledToggle.checked });
  });
});

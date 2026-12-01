(() => {
  const form = document.getElementById("profile-form");
  const submitBtn = document.getElementById("submit-btn");
  const loadSampleBtn = document.getElementById("load-sample-btn");
  const resetFormBtn = document.getElementById("reset-form-btn");
  const copyJsonBtn = document.getElementById("copy-json-btn");
  const statusPill = document.getElementById("request-status");
  const formAlert = document.getElementById("form-alert");

  const bioInput = document.getElementById("bio");
  const bioCounter = document.getElementById("bio-counter");

  const emptyState = document.getElementById("empty-state");
  const profileCard = document.getElementById("profile-card");
  const cardId = document.getElementById("card-id");
  const cardAvatar = document.getElementById("card-avatar");
  const cardInitials = document.getElementById("card-initials");
  const cardName = document.getElementById("card-name");
  const cardHandle = document.getElementById("card-handle");
  const cardRole = document.getElementById("card-role");
  const cardLocation = document.getElementById("card-location");
  const cardBio = document.getElementById("card-bio");
  const cardWords = document.getElementById("card-words");
  const cardChars = document.getElementById("card-chars");
  const cardTheme = document.getElementById("card-theme");
  const cardTimestamp = document.getElementById("card-timestamp");

  const inspectorRequest = document.getElementById("inspector-request");
  const inspectorResponse = document.getElementById("inspector-response");

  const FIELDS = ["name", "role", "location", "bio", "image_url"];
  let latestCardData = null;

  function updateBioCounter() {
    bioCounter.textContent = `${bioInput.value.length} / 320`;
  }

  function setStatus(state, text) {
    statusPill.className = `status-pill status-${state}`;
    statusPill.textContent = text;
  }

  function clearErrors() {
    formAlert.classList.add("hidden");
    formAlert.textContent = "";
    FIELDS.forEach((field) => {
      const input = document.getElementById(field);
      const errEl = document.getElementById(`error-${field}`);
      if (input) input.classList.remove("invalid");
      if (errEl) errEl.textContent = "";
    });
  }

  function showErrors(message, errors = {}) {
    formAlert.textContent = message || "Please check your inputs.";
    formAlert.classList.remove("hidden");

    Object.entries(errors).forEach(([field, msg]) => {
      const input = document.getElementById(field);
      const errEl = document.getElementById(`error-${field}`);
      if (input) input.classList.add("invalid");
      if (errEl) errEl.textContent = msg;
    });
  }

  function showInitialsFallback(initials) {
    cardAvatar.classList.add("hidden");
    cardInitials.textContent = initials || "?";
    cardInitials.classList.remove("hidden");
  }

  function renderProfileCard(card) {
    latestCardData = card;
    copyJsonBtn.disabled = false;

    profileCard.style.setProperty("--card-accent", card.theme_tokens.accent);
    profileCard.style.setProperty("--card-soft", card.theme_tokens.soft);

    cardId.textContent = card.id;
    cardName.textContent = card.name;
    cardHandle.textContent = card.handle;
    cardRole.textContent = card.role;

    if (card.location) {
      cardLocation.textContent = card.location;
      cardLocation.classList.remove("hidden");
    } else {
      cardLocation.textContent = "";
      cardLocation.classList.add("hidden");
    }

    cardBio.textContent = card.bio;
    cardWords.textContent = card.stats.bio_words;
    cardChars.textContent = card.stats.bio_characters;
    cardTheme.textContent = card.theme_tokens.label;
    cardTimestamp.textContent = card.generated_at;
    cardTimestamp.setAttribute("datetime", card.generated_at_iso);

    cardInitials.textContent = card.initials;
    cardInitials.classList.add("hidden");
    cardAvatar.classList.remove("hidden");
    cardAvatar.alt = `${card.name} avatar`;
    cardAvatar.onerror = () => showInitialsFallback(card.initials);
    cardAvatar.src = card.image_url;

    emptyState.classList.add("hidden");
    profileCard.classList.remove("hidden");
  }

  function collectPayload() {
    const formData = new FormData(form);
    return {
      name: formData.get("name") || "",
      role: formData.get("role") || "",
      location: formData.get("location") || "",
      bio: formData.get("bio") || "",
      image_url: formData.get("image_url") || "",
      theme: formData.get("theme") || "indigo",
    };
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearErrors();

    const payload = collectPayload();
    inspectorRequest.textContent = JSON.stringify(payload, null, 2);

    submitBtn.disabled = true;
    submitBtn.textContent = "Generating...";
    setStatus("loading", "POST /api/profile-card...");

    try {
      const response = await fetch("/api/profile-card", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      inspectorResponse.textContent = JSON.stringify(data, null, 2);

      if (!response.ok || !data.ok) {
        setStatus("error", `HTTP ${response.status}`);
        showErrors(data.message, data.errors);
        return;
      }

      setStatus("success", "200 OK");
      renderProfileCard(data.card);
    } catch (error) {
      setStatus("error", "Network Error");
      showErrors("Unable to reach the backend server. Ensure Flask is running.");
      inspectorResponse.textContent = JSON.stringify({ error: String(error) }, null, 2);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Generate Profile Card";
    }
  });

  loadSampleBtn.addEventListener("click", () => {
    clearErrors();
    document.getElementById("name").value = "Maya Lin";
    document.getElementById("role").value = "Full-Stack Engineer";
    document.getElementById("location").value = "Seattle, WA";
    document.getElementById("bio").value =
      "Designing resilient APIs, fast web interfaces, and developer tools that stay out of your way.";
    document.getElementById("image_url").value = `${window.location.origin}/static/sample-avatar.svg`;

    const emeraldRadio = form.querySelector('input[name="theme"][value="emerald"]');
    if (emeraldRadio) emeraldRadio.checked = true;

    updateBioCounter();
    setStatus("idle", "Sample loaded");
  });

  resetFormBtn.addEventListener("click", () => {
    form.reset();
    clearErrors();
    updateBioCounter();
    latestCardData = null;
    copyJsonBtn.disabled = true;
    profileCard.classList.add("hidden");
    emptyState.classList.remove("hidden");
    inspectorRequest.textContent = "{}";
    inspectorResponse.textContent = "{}";
    setStatus("idle", "Ready");
  });

  copyJsonBtn.addEventListener("click", async () => {
    if (!latestCardData) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(latestCardData, null, 2));
      const originalText = copyJsonBtn.textContent;
      copyJsonBtn.textContent = "Copied!";
      setTimeout(() => {
        copyJsonBtn.textContent = originalText;
      }, 1500);
    } catch {
      copyJsonBtn.textContent = "Copy failed";
    }
  });

  bioInput.addEventListener("input", updateBioCounter);
  updateBioCounter();
})();


document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("reviewForm");
  const params = new URLSearchParams(window.location.search);
  const itemId = params.get("id");

  const ratingSelect = document.getElementById("rating");
  const predictionBox = document.getElementById("predictionBox");
  const predictionTag = document.getElementById("predictionTag");

  let modelPrediction = null;

  // === Run model ONLY after rating is selected ===
  ratingSelect.addEventListener("change", async () => {
    const title = document.getElementById("title").value.trim();
    const desc = document.getElementById("desc").value.trim();
    const rating = ratingSelect.value;

    if (!rating) return;

    try {
      const res = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, desc, rating })
      });
      const result = await res.json();
      modelPrediction = result.predicted;

      predictionBox.style.display = "block";
      predictionTag.className = modelPrediction ? "rec-tag yes" : "rec-tag no";
      predictionTag.textContent = modelPrediction ? "Recommended" : "Not Recommended";
    } catch (err) {
      console.error("Prediction error:", err);
    }
  });

  // === Submit form ===
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const title = document.getElementById("title").value.trim();
    const desc = document.getElementById("desc").value.trim();
    const rating = document.getElementById("rating").value;
    const override = document.getElementById("override").value;

    let isRecommended = modelPrediction;
    if (override === "yes") isRecommended = true;
    if (override === "no") isRecommended = false;

    const res = await fetch("/api/add_review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        item_id: itemId,
        title,
        desc,
        rating,
        recommended: isRecommended
      })
    });

    const out = await res.json();
    if (out.success) {
      window.location.href = `/item.html?id=${itemId}`;
    } else {
      alert("Error: " + (out.error || "Failed to save review"));
    }
  });
});

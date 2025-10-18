// static/js/item.js
(function () {
  // robust check for recommended values
  function isRecommended(val) {
    if (val === null || val === undefined) return false;
    const s = String(val).trim().toLowerCase();
    return s === "1" || s === "true" || s === "yes";
  }

  // get item id from query string ?id=...
  function resolveItemId() {
    const q = new URLSearchParams(window.location.search).get("id");
    if (q && q.trim() !== "") return q.trim();
    return null;
  }

  // Create a review box DOM node
  function makeReviewBox(review, index) {
    const box = document.createElement("div");
    box.className = "review-box";

    const title = document.createElement("h4");
    title.className = "review-title";
    title.textContent = review["Title"] || "(No title)";
    box.appendChild(title);

    const txt = document.createElement("p");
    txt.className = "review-text";
    txt.textContent = review["Review Text"] || "(No review text)";
    box.appendChild(txt);

    const meta = document.createElement("div");
    meta.className = "review-meta";

    const recTag = document.createElement("span");
    const rec = isRecommended(review["Recommended IND"]);
    recTag.className = rec ? "rec-tag yes" : "rec-tag no";
    recTag.textContent = rec ? "Recommended" : "Not Recommended";

    // optional: show rating
    const rating = document.createElement("span");
    rating.className = "small-meta";
    if (review["Rating"] !== undefined && review["Rating"] !== "") {
      rating.textContent = "Rating: " + String(review["Rating"]);
    }

    meta.appendChild(recTag);
    if (rating.textContent) {
      const spacer = document.createElement("span");
      spacer.style.marginLeft = "10px";
      spacer.appendChild(rating);
      meta.appendChild(spacer);
    }
    box.appendChild(meta);

    return box;
  }

  async function init() {
    const id = resolveItemId();
    if (!id) {
      document.getElementById("itemTitle").textContent = "No item ID provided.";
      document.getElementById("noReviewsMsg").style.display = "block";
      return;
    }

    try {
      const res = await fetch(`/api/item/${id}`);
      if (!res.ok) throw new Error("Failed to fetch item details");
      let reviews = await res.json();

      const resNew = await fetch(`/api/new_reviews/${id}`);
        if (resNew.ok) {
        const newOnes = await resNew.json();
        reviews = reviews.concat(newOnes);
}

      if (!reviews || reviews.length === 0) {
        document.getElementById("itemTitle").textContent = "Item not found";
        document.getElementById("noReviewsMsg").style.display = "block";
        return;
      }

      // Use first row for item-level info (title/description)
      const item = reviews[0];
      document.getElementById("itemTitle").textContent =
        item["Clothes Title"] || "(Untitled Item)";

      // Show Clothing ID under the title
      const idElem = document.createElement("div");
      idElem.className = "small-meta";
      idElem.textContent = "Clothing ID: " + item["Clothing ID"];
      document.getElementById("itemTitle").after(idElem);

      // Description
      document.getElementById("itemDesc").textContent =
        item["Clothes Description"] || "";

      // Render each review as a boxed card
      const container = document.getElementById("reviewsContainer");
      container.innerHTML = ""; // clear
      reviews.forEach((r, idx) => {
        const box = makeReviewBox(r, idx);
        container.appendChild(box);
      });

      // Add review button → redirect to review.html?id=<id>
      const addBtn = document.getElementById("addReviewBtn");
      if (addBtn) {
        addBtn.addEventListener("click", () => {
          window.location.href = `/review?id=${id}`;
        });
      }
    } catch (err) {
      console.error("Error loading item/reviews:", err);
      document.getElementById("itemTitle").textContent = "Error loading item";
      document.getElementById("noReviewsMsg").style.display = "block";
    }
  }

  // wait for DOM then init
  document.addEventListener("DOMContentLoaded", init);
})();

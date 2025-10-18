// main.js
const DATA_PATH = "/api/items";
const ITEMS_PER_PAGE = 12;
let data = [];
let filtered = [];
let currentPage = 1;
let categories = new Set();

document.addEventListener("DOMContentLoaded", async () => {
  await loadData();
  setupControls();
  applyFilterAndRender();
});

async function loadData() {
  try {
    const res = await fetch(DATA_PATH);
    let rows = await res.json();

    // Only keep unique clothing IDs
    const seen = new Set();
    data = rows.filter(r => {
      if (seen.has(r["Clothing ID"])) return false;
      seen.add(r["Clothing ID"]);
      return true;
    }).map(r => ({
      id: String(r["Clothing ID"]).trim(),
      title: r["Clothes Title"] || "(Untitled Item)",
      desc: r["Clothes Description"] || "",
      category: r["Class Name"] || "Uncategorized"
    }));

    // categories
    data.forEach(r => categories.add(r.category));
    populateCategorySelect();

    filtered = [];
    render();
  } catch (err) {
    console.error(err);
    document.getElementById("grid").textContent = "Error loading data.";
  }
}

function populateCategorySelect() {
  const select = document.getElementById("categorySelect");
  categories.forEach(c => {
    const opt = document.createElement("option");
    opt.value = c;
    opt.textContent = c;
    select.appendChild(opt);
  });
}

// normalize query for singular/plural match
function normalizeQuery(q) {
  q = q.toLowerCase().trim();
  if (q.endsWith("es")) q = q.slice(0, -2);
  else if (q.endsWith("s")) q = q.slice(0, -1);
  return q;
}

function setupControls() {
  document.getElementById("searchBtn").addEventListener("click", () => {
    const keyword = document.getElementById("searchId").value.trim().toLowerCase();
    if (!keyword) {
      filtered = [];
      render();
      return;
    }

    const normKeyword = normalizeQuery(keyword);

    filtered = data.filter(d => {
      const titleNorm = normalizeQuery(d.title.toLowerCase());
      const descNorm = normalizeQuery(d.desc.toLowerCase());
      const catNorm = normalizeQuery(d.category.toLowerCase());
      return (
        titleNorm.includes(normKeyword) ||
        descNorm.includes(normKeyword) ||
        catNorm.includes(normKeyword)
      );
    });

    currentPage = 1;
    render();

    // show how many results found
    document.getElementById("pageInfo").textContent = `${filtered.length} results found`;
  });

  document.getElementById("categorySelect").addEventListener("change", e => {
    const val = e.target.value;
    filtered = val ? data.filter(d => d.category === val) : [...data];
    currentPage = 1;
    render();
  });

  document.getElementById("prevBtn").addEventListener("click", () => {
    if (currentPage > 1) { currentPage--; render(); }
  });
  document.getElementById("nextBtn").addEventListener("click", () => {
    const max = Math.ceil(filtered.length / ITEMS_PER_PAGE);
    if (currentPage < max) { currentPage++; render(); }
  });

  filtered = [...data];
}

function applyFilterAndRender() {
  filtered = [...data];
  currentPage = 1;
  render();
}

function render() {
  const grid = document.getElementById("grid");
  grid.innerHTML = "";

  if (filtered.length === 0) {
    document.getElementById("pageInfo").textContent = "No results";
    return;
  }

  const start = (currentPage - 1) * ITEMS_PER_PAGE;
  const items = filtered.slice(start, start + ITEMS_PER_PAGE);

  items.forEach(item => {
    const card = document.createElement("div");
    card.className = "card";
    card.onclick = () => window.location.href = `item.html?id=${item.id}`;

    card.innerHTML = `
      <div class="title">${item.title}</div>
      <div class="meta">ID: ${item.id} | Category: ${item.category}</div>
      <div class="desc">${item.desc.slice(0, 120)}${item.desc.length > 120 ? "…" : ""}</div>
    `;
    grid.appendChild(card);
  });

  const maxPage = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  document.getElementById("pageInfo").textContent = `${currentPage} / ${maxPage}`;
}

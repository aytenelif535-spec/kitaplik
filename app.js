const STORAGE_KEY = "kitaplik_books_v1";
const GOAL_KEY = "kitaplik_goal_v1";
const THEME_KEY = "kitaplik_theme_v1";

const CATEGORY_LABELS = {
  read: "Okuduklarım",
  reading: "Okuyorum",
  todo: "Okuyacaklarım",
  dropped: "Yarım Bıraktım",
};

const SEED_BOOKS = [
  {
    id: "seed-1",
    title: "Kürk Mantolu Madonna",
    author: "Sabahattin Ali",
    category: "read",
    genre: "Roman",
    totalPages: 160,
    currentPage: 160,
    finishDate: "2026-02-14",
    rating: 5,
    color: "#7c3a2d",
    tags: ["favori", "türk edebiyatı"],
    review: "İnsanın ruhuna dokunan, sade ama çok derin bir anlatım. Tek solukta bitti.",
    notes: [
      {
        id: "n1",
        text: "Dünyada en mühim olan şey, bir insanın başka bir insanı anlamasıdır.",
        page: 112,
        createdAt: "2026-02-12",
      },
    ],
    createdAt: 1739500000000,
  },
  {
    id: "seed-2",
    title: "Suç ve Ceza",
    author: "Fyodor Dostoyevski",
    category: "reading",
    genre: "Klasik",
    totalPages: 687,
    currentPage: 245,
    finishDate: "",
    rating: 0,
    color: "#2f4858",
    tags: ["klasik", "psikoloji"],
    review: "Psikolojik tahliller inanılmaz yoğun, yavaş yavaş sindirerek okuyorum.",
    notes: [
      {
        id: "n2",
        text: "Raskolnikov'un iç çatışmaları ilk bölümden itibaren gerilimi yükseltiyor.",
        page: 98,
        createdAt: "2026-12-20",
      },
    ],
    createdAt: 1766200000000,
  },
  {
    id: "seed-3",
    title: "Dune",
    author: "Frank Herbert",
    category: "todo",
    genre: "Bilim Kurgu",
    totalPages: 712,
    currentPage: 0,
    finishDate: "",
    rating: 0,
    color: "#a67c2e",
    tags: ["seri", "bilim kurgu"],
    review: "Uzun zamandır listemde olan bir bilim kurgu klasiği.",
    notes: [],
    createdAt: 1766100000000,
  },
  {
    id: "seed-4",
    title: "Sapiens",
    author: "Yuval Noah Harari",
    category: "read",
    genre: "Tarih",
    totalPages: 412,
    currentPage: 412,
    finishDate: "2026-01-10",
    rating: 4,
    color: "#3e5c4a",
    tags: ["tarih", "başucu"],
    review: "İnsanlık tarihine farklı bir açıdan bakmayı sağlayan sürükleyici bir kitap.",
    notes: [],
    createdAt: 1736500000000,
  },
];

let books = loadBooks();
let activeCategory = "all";
let viewMode = "shelf"; // "shelf" | "grid"
let selectedBookId = null;

// DOM Elements
const booksContainer = document.getElementById("booksContainer");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const viewShelfBtn = document.getElementById("viewShelfBtn");
const viewGridBtn = document.getElementById("viewGridBtn");
const tabs = document.querySelectorAll(".tab");

const statTotal = document.getElementById("statTotal");
const statRead = document.getElementById("statRead");
const statReading = document.getElementById("statReading");
const statTodo = document.getElementById("statTodo");
const statAvg = document.getElementById("statAvg");
const goalTitle = document.getElementById("goalTitle");
const goalSummary = document.getElementById("goalSummary");
const goalProgressFill = document.getElementById("goalProgressFill");
const themeToggleBtn = document.getElementById("themeToggleBtn");

// Book Modal
const bookModal = document.getElementById("bookModal");
const modalTitle = document.getElementById("modalTitle");
const bookForm = document.getElementById("bookForm");
const bookIdInput = document.getElementById("bookId");
const titleInput = document.getElementById("titleInput");
const authorInput = document.getElementById("authorInput");
const categoryInput = document.getElementById("categoryInput");
const genreInput = document.getElementById("genreInput");
const totalPagesInput = document.getElementById("totalPagesInput");
const currentPageInput = document.getElementById("currentPageInput");
const finishDateInput = document.getElementById("finishDateInput");
const ratingInput = document.getElementById("ratingInput");
const colorInput = document.getElementById("colorInput");
const tagsInput = document.getElementById("tagsInput");
const reviewInput = document.getElementById("reviewInput");
const starPickerBtns = document.querySelectorAll("#starPicker button[data-star]");
const colorPickerBtns = document.querySelectorAll("#colorPicker button[data-color]");

// Detail Modal
const detailModal = document.getElementById("detailModal");
const detailBadge = document.getElementById("detailBadge");
const detailTitle = document.getElementById("detailTitle");
const detailAuthor = document.getElementById("detailAuthor");
const detailGenre = document.getElementById("detailGenre");
const detailRating = document.getElementById("detailRating");
const detailPages = document.getElementById("detailPages");
const detailDate = document.getElementById("detailDate");
const detailTags = document.getElementById("detailTags");
const detailProgressWrap = document.getElementById("detailProgressWrap");
const detailProgressText = document.getElementById("detailProgressText");
const detailProgressFill = document.getElementById("detailProgressFill");
const quickPageInput = document.getElementById("quickPageInput");
const detailReview = document.getElementById("detailReview");
const noteForm = document.getElementById("noteForm");
const noteInput = document.getElementById("noteInput");
const notePageInput = document.getElementById("notePageInput");
const notesList = document.getElementById("notesList");

const toast = document.getElementById("toast");

function loadBooks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_BOOKS));
      return structuredClone(SEED_BOOKS);
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveBooks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.remove("hidden");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toast.classList.add("hidden"), 2400);
}

function escapeHtml(str = "") {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function formatStars(rating) {
  if (!rating || rating < 1) return "—";
  return "★".repeat(rating) + "☆".repeat(5 - rating);
}

function updateStats() {
  const total = books.length;
  const readCount = books.filter((b) => b.category === "read").length;
  const readingCount = books.filter((b) => b.category === "reading").length;
  const todoCount = books.filter((b) => b.category === "todo").length;

  const rated = books.filter((b) => Number(b.rating) > 0);
  const avg = rated.length
    ? (rated.reduce((sum, b) => sum + Number(b.rating), 0) / rated.length).toFixed(1)
    : "—";

  statTotal.textContent = total;
  statRead.textContent = readCount;
  statReading.textContent = readingCount;
  statTodo.textContent = todoCount;
  statAvg.textContent = avg === "—" ? "—" : `${avg} ★`;

  // Yıllık Okuma Hedefi
  const currentYear = new Date().getFullYear();
  const goal = Math.max(1, Number(localStorage.getItem(GOAL_KEY)) || 12);
  const readThisYear = books.filter((b) => {
    if (b.category !== "read") return false;
    if (!b.finishDate) return true;
    return String(b.finishDate).startsWith(String(currentYear));
  }).length;
  const pct = Math.min(100, Math.round((readThisYear / goal) * 100));
  goalTitle.textContent = `${currentYear} Okuma Hedefi`;
  goalSummary.textContent = `${readThisYear} / ${goal} kitap okundu (%${pct})`;
  goalProgressFill.style.width = `${pct}%`;
}

function getFilteredBooks() {
  const q = searchInput.value.trim().toLowerCase();
  const sort = sortSelect.value;

  let list = books.filter((b) => {
    if (activeCategory !== "all" && b.category !== activeCategory) return false;
    if (!q) return true;
    const inNotes = (b.notes || []).some((n) => n.text.toLowerCase().includes(q));
    const inTags = (b.tags || []).some((t) => t.toLowerCase().includes(q));
    return (
      b.title.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q) ||
      (b.genre || "").toLowerCase().includes(q) ||
      (b.review || "").toLowerCase().includes(q) ||
      inNotes ||
      inTags
    );
  });

  list.sort((a, b) => {
    if (sort === "rating") return (b.rating || 0) - (a.rating || 0);
    if (sort === "title") return a.title.localeCompare(b.title, "tr");
    if (sort === "author") return a.author.localeCompare(b.author, "tr");
    return (b.createdAt || 0) - (a.createdAt || 0);
  });

  return list;
}

function render() {
  updateStats();
  const list = getFilteredBooks();

  if (list.length === 0) {
    booksContainer.innerHTML = `
      <div class="empty-state">
        <h3>Bu rafta henüz kitap yok</h3>
        <p>Yeni bir kitap ekleyerek veya aramayı değiştirerek kitaplığını doldurabilirsin.</p>
        <button class="btn btn-primary" onclick="openBookModal()">+ Kitap Ekle</button>
      </div>
    `;
    return;
  }

  if (viewMode === "shelf") {
    const perShelf = 6;
    const shelves = [];
    for (let i = 0; i < list.length; i += perShelf) {
      shelves.push(list.slice(i, i + perShelf));
    }

    booksContainer.innerHTML = `
      <div class="bookshelf">
        ${shelves
          .map(
            (row) => `
          <div class="shelf-row">
            <div class="shelf-books">
              ${row
                .map(
                  (book) => `
                <article class="book-cover" style="--cover: ${book.color || "#7c3a2d"}" onclick="openDetail('${book.id}')">
                  <div>
                    <span class="cover-badge">${CATEGORY_LABELS[book.category] || ""}</span>
                    <h3>${escapeHtml(book.title)}</h3>
                    <div class="cover-author">${escapeHtml(book.author)}</div>
                  </div>
                  <div class="cover-bottom">
                    <span class="cover-stars">${book.rating ? "★".repeat(book.rating) : "Puansız"}</span>
                    <span>${(book.notes || []).length ? `📝 ${book.notes.length}` : ""}</span>
                  </div>
                </article>
              `
                )
                .join("")}
            </div>
            <div class="shelf-plank"></div>
          </div>
        `
          )
          .join("")}
      </div>
    `;
  } else {
    booksContainer.innerHTML = `
      <div class="books-grid">
        ${list
          .map(
            (book) => `
          <article class="book-card" style="--cover: ${book.color || "#7c3a2d"}" onclick="openDetail('${book.id}')">
            <div class="card-top">
              <div>
                <h3 class="card-title">${escapeHtml(book.title)}</h3>
                <div class="card-author">${escapeHtml(book.author)}</div>
              </div>
              <span class="badge badge-${book.category}">${CATEGORY_LABELS[book.category] || ""}</span>
            </div>
            ${book.review ? `<p class="card-review">${escapeHtml(book.review)}</p>` : ""}
            ${
              (book.tags || []).length
                ? `<div class="tags-row">${book.tags
                    .map((t) => `<span class="tag-chip">#${escapeHtml(t)}</span>`)
                    .join("")}</div>`
                : ""
            }
            <div class="card-footer">
              <span class="stars-inline">${formatStars(book.rating)}</span>
              <span>${book.genre ? escapeHtml(book.genre) + " • " : ""}${(book.notes || []).length} not</span>
            </div>
          </article>
        `
          )
          .join("")}
      </div>
    `;
  }
}

// Star & Color Pickers
function setStarUI(val) {
  ratingInput.value = val;
  starPickerBtns.forEach((btn) => {
    btn.classList.toggle("active", Number(btn.dataset.star) <= Number(val));
  });
}

function setColorUI(color) {
  colorInput.value = color;
  colorPickerBtns.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.color.toLowerCase() === color.toLowerCase());
  });
}

// Add/Edit Modal
function openBookModal(book = null) {
  bookForm.reset();
  if (book) {
    modalTitle.textContent = "Kitabı Düzenle";
    bookIdInput.value = book.id;
    titleInput.value = book.title;
    authorInput.value = book.author;
    categoryInput.value = book.category;
    genreInput.value = book.genre || "";
    totalPagesInput.value = book.totalPages || "";
    currentPageInput.value = book.currentPage || "";
    finishDateInput.value = book.finishDate || "";
    tagsInput.value = (book.tags || []).join(", ");
    reviewInput.value = book.review || "";
    setStarUI(book.rating || 0);
    setColorUI(book.color || "#7c3a2d");
  } else {
    modalTitle.textContent = "Yeni Kitap Ekle";
    bookIdInput.value = "";
    categoryInput.value = activeCategory === "all" ? "todo" : activeCategory;
    setStarUI(0);
    setColorUI("#7c3a2d");
  }
  bookModal.classList.remove("hidden");
  titleInput.focus();
}

function closeBookModal() {
  bookModal.classList.add("hidden");
}

bookForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const id = bookIdInput.value;
  const totalPages = Number(totalPagesInput.value) || 0;
  let currentPage = Number(currentPageInput.value) || 0;
  const category = categoryInput.value;

  if (category === "read" && totalPages > 0 && currentPage === 0) {
    currentPage = totalPages;
  }

  const payload = {
    title: titleInput.value.trim(),
    author: authorInput.value.trim(),
    category,
    genre: genreInput.value.trim(),
    totalPages,
    currentPage: totalPages ? Math.min(currentPage, totalPages) : currentPage,
    finishDate: finishDateInput.value,
    rating: Number(ratingInput.value) || 0,
    color: colorInput.value,
    tags: tagsInput.value
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean),
    review: reviewInput.value.trim(),
  };

  if (id) {
    const idx = books.findIndex((b) => b.id === id);
    if (idx !== -1) {
      books[idx] = { ...books[idx], ...payload };
      showToast("Kitap güncellendi.");
    }
  } else {
    books.unshift({
      id: "book-" + Date.now(),
      ...payload,
      notes: [],
      createdAt: Date.now(),
    });
    showToast("Kitap kitaplığa eklendi.");
  }

  saveBooks();
  closeBookModal();
  render();

  if (id && selectedBookId === id && !detailModal.classList.contains("hidden")) {
    openDetail(id);
  }
});

// Detail Modal
function openDetail(id) {
  const book = books.find((b) => b.id === id);
  if (!book) return;
  selectedBookId = id;

  detailBadge.textContent = CATEGORY_LABELS[book.category] || "";
  detailBadge.className = `badge badge-${book.category}`;
  detailTitle.textContent = book.title;
  detailAuthor.textContent = book.author;
  detailGenre.textContent = book.genre || "—";
  detailRating.textContent = formatStars(book.rating);
  detailPages.textContent = book.totalPages ? `${book.currentPage || 0} / ${book.totalPages}` : "—";
  detailDate.textContent = book.finishDate || "—";
  detailReview.textContent = book.review || "Henüz bir değerlendirme eklenmedi.";
  detailTags.innerHTML = (book.tags || [])
    .map(
      (t) =>
        `<span class="tag-chip clickable" onclick="filterByTag('${escapeHtml(t)}')">#${escapeHtml(t)}</span>`
    )
    .join("");

  if (book.totalPages > 0) {
    const pct = Math.min(100, Math.round(((book.currentPage || 0) / book.totalPages) * 100));
    detailProgressWrap.classList.remove("hidden");
    detailProgressText.textContent = `${pct}% (${book.currentPage || 0}/${book.totalPages})`;
    detailProgressFill.style.width = `${pct}%`;
    quickPageInput.value = book.currentPage || 0;
    quickPageInput.max = book.totalPages;
  } else {
    detailProgressWrap.classList.add("hidden");
  }

  renderNotes(book);
  detailModal.classList.remove("hidden");
}

function renderNotes(book) {
  const notes = book.notes || [];
  if (notes.length === 0) {
    notesList.innerHTML = `<li class="meta-label">Henüz not veya alıntı eklenmedi.</li>`;
    return;
  }
  notesList.innerHTML = notes
    .map(
      (n) => `
    <li class="note-item">
      <div>
        <p>${escapeHtml(n.text)}</p>
        <div class="note-meta">
          ${n.page ? `Sayfa ${n.page} • ` : ""}${n.createdAt || ""}
        </div>
      </div>
      <button class="note-del" title="Notu sil" onclick="deleteNote('${n.id}')">✕</button>
    </li>
  `
    )
    .join("");
}

function closeDetailModal() {
  detailModal.classList.add("hidden");
  selectedBookId = null;
}

noteForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const book = books.find((b) => b.id === selectedBookId);
  const text = noteInput.value.trim();
  if (!book || !text) return;

  book.notes = book.notes || [];
  book.notes.unshift({
    id: "note-" + Date.now(),
    text,
    page: Number(notePageInput.value) || null,
    createdAt: new Date().toISOString().slice(0, 10),
  });

  saveBooks();
  noteInput.value = "";
  notePageInput.value = "";
  renderNotes(book);
  render();
  showToast("Not eklendi.");
});

window.deleteNote = function (noteId) {
  const book = books.find((b) => b.id === selectedBookId);
  if (!book) return;
  book.notes = (book.notes || []).filter((n) => n.id !== noteId);
  saveBooks();
  renderNotes(book);
  render();
};

document.getElementById("saveQuickPageBtn").addEventListener("click", () => {
  const book = books.find((b) => b.id === selectedBookId);
  if (!book || !book.totalPages) return;
  const val = Math.max(0, Math.min(book.totalPages, Number(quickPageInput.value) || 0));
  book.currentPage = val;
  if (val >= book.totalPages && book.category === "reading") {
    book.category = "read";
    book.finishDate = book.finishDate || new Date().toISOString().slice(0, 10);
    showToast("Tebrikler! Kitap Okuduklarım rafına taşındı.");
  } else {
    showToast("İlerleme güncellendi.");
  }
  saveBooks();
  openDetail(book.id);
  render();
});

document.getElementById("editBookBtn").addEventListener("click", () => {
  const book = books.find((b) => b.id === selectedBookId);
  if (book) openBookModal(book);
});

document.getElementById("deleteBookBtn").addEventListener("click", () => {
  const book = books.find((b) => b.id === selectedBookId);
  if (!book) return;
  if (!confirm(`"${book.title}" kitabını silmek istediğine emin misin?`)) return;
  books = books.filter((b) => b.id !== book.id);
  saveBooks();
  closeDetailModal();
  render();
  showToast("Kitap silindi.");
});

// Event Wiring
document.getElementById("addBookBtn").addEventListener("click", () => openBookModal());
document.getElementById("closeBookModal").addEventListener("click", closeBookModal);
document.getElementById("cancelBookModal").addEventListener("click", closeBookModal);
document.getElementById("closeDetailModal").addEventListener("click", closeDetailModal);
document.getElementById("closeDetailFooterBtn").addEventListener("click", closeDetailModal);

bookModal.addEventListener("click", (e) => {
  if (e.target === bookModal) closeBookModal();
});
detailModal.addEventListener("click", (e) => {
  if (e.target === detailModal) closeDetailModal();
});

starPickerBtns.forEach((btn) => {
  btn.addEventListener("click", () => setStarUI(btn.dataset.star));
});
document.getElementById("clearStarBtn").addEventListener("click", () => setStarUI(0));

colorPickerBtns.forEach((btn) => {
  btn.addEventListener("click", () => setColorUI(btn.dataset.color));
});

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    tabs.forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    activeCategory = tab.dataset.category;
    render();
  });
});

searchInput.addEventListener("input", render);
sortSelect.addEventListener("change", render);

viewShelfBtn.addEventListener("click", () => {
  viewMode = "shelf";
  viewShelfBtn.classList.add("active");
  viewGridBtn.classList.remove("active");
  render();
});

viewGridBtn.addEventListener("click", () => {
  viewMode = "grid";
  viewGridBtn.classList.add("active");
  viewShelfBtn.classList.remove("active");
  render();
});

// Export / Import
document.getElementById("exportBtn").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(books, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `kitapligim-yedek-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast("Yedek indirildi.");
});

document.getElementById("importInput").addEventListener("change", (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(String(reader.result));
      if (!Array.isArray(data)) throw new Error("Geçersiz dosya");
      books = data;
      saveBooks();
      render();
      showToast("Yedek başarıyla yüklendi.");
    } catch {
      alert("Seçilen dosya geçerli bir kitaplık yedeği değil.");
    }
  };
  reader.readAsText(file);
  e.target.value = "";
});

// Tema (Karanlık / Aydınlık Mod)
function applyTheme(theme) {
  const isDark = theme === "dark";
  document.body.classList.toggle("dark", isDark);
  themeToggleBtn.textContent = isDark ? "☀️" : "🌙";
  themeToggleBtn.title = isDark ? "Aydınlık moda geç" : "Karanlık moda geç";
}

applyTheme(localStorage.getItem(THEME_KEY) || "light");

themeToggleBtn.addEventListener("click", () => {
  const next = document.body.classList.contains("dark") ? "light" : "dark";
  localStorage.setItem(THEME_KEY, next);
  applyTheme(next);
});

// Yıllık Hedef Düzenle
document.getElementById("editGoalBtn").addEventListener("click", () => {
  const current = Number(localStorage.getItem(GOAL_KEY)) || 12;
  const input = prompt("Bu yıl kaç kitap okumayı hedefliyorsun?", String(current));
  if (input === null) return;
  const val = Math.max(1, parseInt(input, 10) || current);
  localStorage.setItem(GOAL_KEY, String(val));
  updateStats();
  showToast(`Yıllık hedef ${val} kitap olarak güncellendi.`);
});

// Etikete göre filtrele
window.filterByTag = function (tag) {
  closeDetailModal();
  searchInput.value = tag;
  render();
};

// Initial render
render();

// PWA Service Worker kaydı
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

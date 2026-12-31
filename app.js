const data = window.AI_RESOURCE_DATA;

const byId = (id) => document.getElementById(id);
const externalAttrs = 'target="_blank" rel="noreferrer"';
const page = document.body.dataset.page || "home";
const isHome = page === "home";
const booksPerPage = 30;
const videosPerPage = 30;
let currentBookPage = 1;
let currentVideoPage = 1;

function renderBasics() {
  if (byId("basicsGrid")) {
    byId("basicsGrid").innerHTML = data.basics.map((item) => `
    <article class="info-card">
      <h3>${item.title}</h3>
      <p>${item.text}</p>
    </article>
    `).join("");
  }

  if (byId("ethicsGrid")) {
    byId("ethicsGrid").innerHTML = data.ethics.map((item) => `
    <article class="info-card">
      <h3>${item.title}</h3>
      <p>${item.text}</p>
    </article>
    `).join("");
  }
}

function bookTypeLabel(type) {
  return type === "ebook" ? "電子書" : "實體館藏";
}

function platformLogo(platform = "") {
  if (platform.includes("HyRead")) return "hyreadlogo.png";
  if (platform.includes("UDN")) return "udnlogo.png";
  return "";
}

function bookMeta(book) {
  if (book.code) {
    return `條碼：${book.code}`;
  }
  if (book.type === "ebook") {
    const logo = platformLogo(book.platform);
    return logo
      ? `<span class="platform-logo-wrap"><img src="${logo}" alt="${book.platform}" class="platform-logo"></span>`
      : (book.platform || "電子書");
  }
  return "";
}

function renderBooks(filter = "all", requestedPage = 1) {
  if (!byId("bookGrid")) return;
  const allBooks = filter === "all" ? data.books : data.books.filter((book) => book.type === filter);
  const totalPages = Math.max(1, Math.ceil(allBooks.length / booksPerPage));
  currentBookPage = Math.min(Math.max(1, requestedPage), totalPages);
  const books = isHome
    ? allBooks.slice(0, 5)
    : allBooks.slice((currentBookPage - 1) * booksPerPage, currentBookPage * booksPerPage);
  byId("bookGrid").innerHTML = books.map((book) => `
    <article class="book-card">
      <a class="book-cover" href="${book.url}" ${externalAttrs}>
        <img src="${book.image}" alt="${book.title}">
      </a>
      <div class="book-body">
        <span class="book-type">${bookTypeLabel(book.type)}</span>
        <h3>${book.title}</h3>
        <div class="book-meta ${book.type === "ebook" ? "ebook-platform" : ""}">${book.author ? `作者：${book.author}<br>` : ""}${book.publisher ? `出版社：${book.publisher}<br>` : ""}${bookMeta(book)}</div>
        <a class="button small" href="${book.url}" ${externalAttrs}>開啟連結</a>
      </div>
    </article>
  `).join("");

  const pagination = byId("bookPagination");
  if (pagination) {
    pagination.hidden = isHome || totalPages <= 1;
    pagination.innerHTML = totalPages <= 1 ? "" : Array.from({ length: totalPages }, (_, index) => {
      const pageNumber = index + 1;
      return `<button class="page-button${pageNumber === currentBookPage ? " active" : ""}" type="button" data-book-page="${pageNumber}"${pageNumber === currentBookPage ? ' aria-current="page"' : ""}>${pageNumber}</button>`;
    }).join("");
  }
}

function renderVideos(requestedPage = 1) {
  if (!byId("videoGrid")) return;
  const totalPages = Math.max(1, Math.ceil(data.videos.length / videosPerPage));
  currentVideoPage = Math.min(Math.max(1, requestedPage), totalPages);
  const videos = isHome
    ? data.videos.slice(0, 5)
    : data.videos.slice((currentVideoPage - 1) * videosPerPage, currentVideoPage * videosPerPage);
  const grid = byId("videoGrid");
  grid.replaceChildren(...videos.map((video) => {
    const card = document.createElement("article");
    card.className = "video-card";
    const link = document.createElement("a");
    link.className = "video-link";
    link.href = "https://www.youtube.com/watch?v=" + encodeURIComponent(video.id);
    link.target = "_blank";
    link.rel = "noreferrer";
    link.innerHTML = `
      <div class="video-thumb">
        <img loading="lazy" decoding="async" alt="">
        <span class="play-mark" aria-hidden="true">▶</span>
      </div>
      <div class="video-body"><h3></h3><p class="video-channel"></p></div>`;
    link.querySelector("img").src = "https://i.ytimg.com/vi/" + encodeURIComponent(video.id) + "/hqdefault.jpg";
    link.querySelector("h3").textContent = video.title;
    link.querySelector(".video-channel").textContent = video.channel;
    card.append(link);
    return card;
  }));
  const range = byId("videoRange");
  if (range) {
    const first = (currentVideoPage - 1) * videosPerPage + 1;
    const last = first + videos.length - 1;
    const positions = first === last ? first : `${first}–${last}`;
    range.textContent = videos.length ? `共 ${data.videos.length} 部・顯示第 ${positions} 部` : "共 0 部";
  }

  const pagination = byId("videoPagination");
  if (pagination) {
    pagination.hidden = isHome || totalPages <= 1;
    pagination.innerHTML = totalPages <= 1 ? "" : Array.from({ length: totalPages }, (_, index) => {
      const pageNumber = index + 1;
      return `<button class="page-button${pageNumber === currentVideoPage ? " active" : ""}" type="button" data-video-page="${pageNumber}"${pageNumber === currentVideoPage ? ' aria-current="page"' : ""}>${pageNumber}</button>`;
    }).join("");
  }
}

function favicon(domain) {
  return `https://www.google.com/s2/favicons?domain=${domain}&sz=128`;
}

function renderResources(id, items, label) {
  if (!byId(id)) return;
  const visibleItems = isHome ? items.slice(0, id === "toolGrid" ? 6 : 3) : items;
  byId(id).innerHTML = visibleItems.map((item) => `
    <article class="resource-card">
      <div class="resource-top">
        ${item.domain ? `<img class="resource-logo" src="${favicon(item.domain)}" alt="">` : ""}
        <h3>${item.title}</h3>
      </div>
      <span class="tag">${item.tag}</span>
      <p>${item.text}</p>
      <a class="button small" href="${item.url}" ${externalAttrs}>${label}</a>
    </article>
  `).join("");
}

function renderStats() {
  if (!byId("statBooks")) return;
  byId("statBooks").textContent = data.books.length;
  byId("statVideos").textContent = data.videos.length;
  byId("statTools").textContent = data.tools.length;
}

function bindControls() {
  document.querySelectorAll("[data-book-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll("[data-book-filter]").forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      renderBooks(button.dataset.bookFilter, 1);
    });
  });

  byId("bookPagination")?.addEventListener("click", (event) => {
    const pageButton = event.target.closest("[data-book-page]");
    const activeFilter = document.querySelector("[data-book-filter].active")?.dataset.bookFilter || "all";
    if (pageButton) renderBooks(activeFilter, Number(pageButton.dataset.bookPage));
  });

  byId("videoPagination")?.addEventListener("click", (event) => {
    const pageButton = event.target.closest("[data-video-page]");
    if (pageButton) renderVideos(Number(pageButton.dataset.videoPage));
  });

  const menuButton = document.querySelector(".menu-toggle");
  const nav = byId("siteNav");
  if (menuButton && nav) {
    menuButton.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("open");
      menuButton.setAttribute("aria-expanded", String(isOpen));
    });
  }
}

renderStats();
renderBasics();
renderBooks();
renderVideos();
renderResources("courseGrid", data.courses, "前往學習");
renderResources("toolGrid", data.tools, "前往使用");
bindControls();

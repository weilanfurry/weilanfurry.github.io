import { navGroups } from "./links.js";

const grid = document.querySelector("#navGrid");
const searchInput = document.querySelector("#searchInput");
const stats = document.querySelector("#stats");

function buildStats() {
  const total = navGroups.reduce((sum, group) => sum + group.items.length, 0);
  const labels = [
    `共 ${navGroups.length} 个分类`,
    `共 ${total} 个站点`,
    "支持关键词筛选",
  ];

  stats.innerHTML = labels.map((label) => `<span class="stat">${label}</span>`).join("");
}

function renderGroups(query = "") {
  const keyword = query.trim().toLowerCase();
  const filtered = navGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => {
        if (!keyword) return true;
        return [group.title, item.name, item.note]
          .join(" ")
          .toLowerCase()
          .includes(keyword);
      }),
    }))
    .filter((group) => group.items.length > 0);

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="empty">没有找到匹配的导航项。</div>`;
    return;
  }

  grid.innerHTML = filtered
    .map(
      (group) => `
        <section class="group">
          <h2>${group.title}</h2>
          <p>${group.description}</p>
          <div class="cards">
            ${group.items
              .map(
                (item) => `
                  <a class="card" href="${item.url}" target="_blank" rel="noreferrer">
                    <div>
                      <strong>${item.name}</strong>
                      <span>${item.note}</span>
                    </div>
                    <span class="tag">${new URL(item.url).hostname}</span>
                  </a>
                `,
              )
              .join("")}
          </div>
        </section>
      `,
    )
    .join("");
}

buildStats();
renderGroups();

searchInput.addEventListener("input", (event) => {
  renderGroups(event.target.value);
});

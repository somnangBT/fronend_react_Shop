import React from "react";

export const resolveMediaUrl = (rawPath, apiUrl, fallback = "/logo512.png") => {
  if (!rawPath || typeof rawPath !== "string") {
    return fallback;
  }
  const val = rawPath.trim();
  if (!val) return fallback;
  if (val.startsWith("http")) return val;
  return `${apiUrl}${val.startsWith("/") ? "" : "/"}${val}`;
};

export const getPaginationItems = (current, total) => {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const items = [1];
  const left = Math.max(2, current - 1);
  const right = Math.min(total - 1, current + 1);

  if (left > 2) items.push("ellipsis-left");
  for (let i = left; i <= right; i += 1) {
    items.push(i);
  }
  if (right < total - 1) items.push("ellipsis-right");
  items.push(total);
  return items;
};

export const PaginationControls = ({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  itemLabel = "មុខទំនិញ",
  ariaLabel = "Pagination",
  onPageChange,
}) => {
  if (totalItems <= 0) return null;

  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * itemsPerPage;
  const endCount = Math.min(startIndex + itemsPerPage, totalItems);

  return (
    <div className="products-pagination-bar">
      <div className="products-pagination-summary">
        បង្ហាញ {startIndex + 1}–{endCount} នៃ {totalItems} {itemLabel}
        {totalPages > 1 ? ` • ទំព័រ ${safePage} / ${totalPages}` : ""}
      </div>

      {totalPages > 1 && (
        <nav className="products-pagination" aria-label={ariaLabel}>
          <button
            type="button"
            className="pagination-btn pagination-nav-btn"
            onClick={() => onPageChange(safePage - 1)}
            disabled={safePage <= 1}
          >
            ‹ មុន
          </button>

          <div className="pagination-pages">
            {getPaginationItems(safePage, totalPages).map((item) => {
              if (typeof item === "string") {
                return (
                  <span key={item} className="pagination-ellipsis" aria-hidden="true">
                    …
                  </span>
                );
              }
              return (
                <button
                  key={item}
                  type="button"
                  className={`pagination-btn ${item === safePage ? "active" : ""}`}
                  onClick={() => onPageChange(item)}
                  aria-current={item === safePage ? "page" : undefined}
                >
                  {item}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className="pagination-btn pagination-nav-btn"
            onClick={() => onPageChange(safePage + 1)}
            disabled={safePage >= totalPages}
          >
            បន្ទាប់ ›
          </button>
        </nav>
      )}
    </div>
  );
};

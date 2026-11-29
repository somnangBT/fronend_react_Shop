import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import CardProduct from "../CardProduct";
import { KhmerDivider, KhmerPediment, KhmerPhkaChan, KhmerTevada } from "../KhmerOrnament";
import { API_BASE_URL as API_URL } from "../../config/api";
import { PaginationControls, resolveMediaUrl } from "../../utils/pagination";
import "../styles/Categories.css";

const CATEGORIES_PER_PAGE = 8; // 2 rows × 4 category cards per page

const Categories = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const categoryGridRef = useRef(null);
  const resultsRef = useRef(null);

  const [rawCategories, setRawCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [catSearch, setCatSearch] = useState("");
  const [catPage, setCatPage] = useState(1);

  const initialCategory = new URLSearchParams(location.search).get("category") || "all";
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);

  useEffect(() => {
    const paramCat = new URLSearchParams(location.search).get("category") || "all";
    setSelectedCategory(paramCat);
  }, [location.search]);

  const fetchAllData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [catRes, prodRes] = await Promise.all([
        fetch(`${API_URL}/api/categories`),
        fetch(`${API_URL}/api/products`),
      ]);

      if (!catRes.ok) throw new Error(`Categories HTTP ${catRes.status}`);
      if (!prodRes.ok) throw new Error(`Products HTTP ${prodRes.status}`);

      const catJson = await catRes.json();
      const prodJson = await prodRes.json();

      const catList = Array.isArray(catJson?.data)
        ? catJson.data
        : Array.isArray(catJson)
        ? catJson
        : [];
      const prodList = Array.isArray(prodJson?.data)
        ? prodJson.data
        : Array.isArray(prodJson)
        ? prodJson
        : [];

      setRawCategories(catList);
      setProducts(prodList);
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  // Enrich each category with product count, preview thumbnail, and starting price
  const enrichedCategories = useMemo(() => {
    return rawCategories.map((cat) => {
      const catLower = (cat.cat_name || "").toLowerCase();
      const matchingProducts = products.filter(
        (p) => (p.category?.cat_name || "").toLowerCase() === catLower || p.category_id === cat.cat_id
      );

      let minPrice = null;
      matchingProducts.forEach((p) => {
        const rawPrice = parseFloat(p.price) || 0;
        const discount = parseFloat(p.discount) || 0;
        const finalPrice = discount > 0 ? rawPrice * (1 - discount / 100) : rawPrice;
        if (minPrice === null || finalPrice < minPrice) {
          minPrice = finalPrice;
        }
      });

      const firstImgProduct = matchingProducts.find((p) => p.image && String(p.image).trim() !== "");
      return {
        ...cat,
        productCount: matchingProducts.length,
        minPrice,
        previewImage: resolveMediaUrl(firstImgProduct?.image, API_URL, "/logo512.png"),
      };
    });
  }, [rawCategories, products]);

  const filteredCategories = useMemo(() => {
    const q = catSearch.trim().toLowerCase();
    if (!q) return enrichedCategories;
    return enrichedCategories.filter((cat) =>
      (cat.cat_name || "").toLowerCase().includes(q)
    );
  }, [enrichedCategories, catSearch]);

  useEffect(() => {
    setCatPage(1);
  }, [catSearch]);

  const totalCatPages = Math.max(1, Math.ceil(filteredCategories.length / CATEGORIES_PER_PAGE));
  const safeCatPage = Math.min(catPage, totalCatPages);
  const paginatedCategories = useMemo(() => {
    const start = (safeCatPage - 1) * CATEGORIES_PER_PAGE;
    return filteredCategories.slice(start, start + CATEGORIES_PER_PAGE);
  }, [filteredCategories, safeCatPage]);

  const prefetchedCategoryNames = useMemo(
    () => ["all", ...rawCategories.map((c) => c.cat_name)],
    [rawCategories]
  );

  const handleSelectCategory = (catName, shouldScroll = true) => {
    setSelectedCategory(catName);
    const nextUrl =
      catName && catName !== "all"
        ? `/categories?category=${encodeURIComponent(catName)}`
        : "/categories";
    navigate(nextUrl, { replace: true });

    if (shouldScroll && resultsRef.current) {
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    }
  };

  const handleCatPageChange = (page) => {
    const next = Math.max(1, Math.min(page, totalCatPages));
    if (next === safeCatPage) return;
    setCatPage(next);
    if (categoryGridRef.current) {
      categoryGridRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const selectedBanner = (
    <div ref={resultsRef} id="category-filtered-products" className="category-results-banner">
      <div>
        <span className="category-results-eyebrow">លទ្ធផលទំនិញតាមប្រភេទ</span>
        <h3 className="category-results-title">
          {selectedCategory === "all"
            ? "📦 មុខទំនិញទាំងអស់ (All Categories)"
            : `🗂️ ប្រភេទ៖ «${selectedCategory}»`}
        </h3>
      </div>

      <div className="category-results-actions">
        {selectedCategory !== "all" && (
          <button
            type="button"
            className="category-clear-btn"
            onClick={() => handleSelectCategory("all", false)}
          >
            ✕ មើលទាំងអស់
          </button>
        )}
        <button
          type="button"
          className="category-open-products-btn"
          onClick={() =>
            navigate(
              selectedCategory !== "all"
                ? `/products?category=${encodeURIComponent(selectedCategory)}`
                : "/products"
            )
          }
        >
          បើកទំព័រ Products →
        </button>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="product-loading">
        <div className="loading-spinner"></div>
        <p>កំពុងទាញយកប្រភេទទំនិញទាំងអស់...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="product-error">
        <h3>មានបញ្ហាក្នុងការទាញយកទិន្នន័យ</h3>
        <p>{error}</p>
        <button type="button" onClick={fetchAllData}>
          ព្យាយាមម្តងទៀត
        </button>
      </div>
    );
  }

  return (
    <div className="categories-page">
      <section className="categories-directory-section khmer-bg-watermark">
        <div className="categories-container">
          <div className="products-header">
            <KhmerPediment width={360} />
            <div
              className="products-sub-badge-wrapper"
              style={{ width: "100%", display: "flex", justifyContent: "center", margin: "0.8rem 0" }}
            >
              <div className="products-sub-badge" style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
                <KhmerTevada size={22} />
                <KhmerPhkaChan size={15} />
                <span>🗂️ ស្វែងរកទំនិញងាយស្រួលតាមប្រភេទនីមួយៗ</span>
                <KhmerPhkaChan size={15} />
              </div>
            </div>
            <h1 className="products-title">ប្រភេទទំនិញទាំងអស់ (Categories)</h1>
            <KhmerDivider />
            <p className="products-description">
              ស្វែងរក និងចុចលើប្រភេទទំនិញខាងក្រោមដើម្បីតម្រៀបមើលផលិតផលភ្លាមៗ — គាំទ្រប្រភេទទំនិញច្រើនជាមួយប្រព័ន្ធស្វែងរក និង Pagination។
            </p>
          </div>

          {/* Search Category + Stats Controls */}
          <div className="categories-toolbar" ref={categoryGridRef}>
            <div className="categories-search-wrap">
              <input
                type="text"
                value={catSearch}
                onChange={(e) => setCatSearch(e.target.value)}
                placeholder="🔍 ស្វែងរកឈ្មោះប្រភេទទំនិញ (ឧ. Electronics, Drinks)..."
                aria-label="ស្វែងរកប្រភេទទំនិញ"
                className="categories-search-input"
              />
              {catSearch && (
                <button
                  type="button"
                  onClick={() => setCatSearch("")}
                  className="categories-search-clear"
                  title="សម្អាតការស្វែងរក"
                >
                  ×
                </button>
              )}
            </div>

            <div className="categories-stats-row">
              <button
                type="button"
                className={`category-all-pill ${selectedCategory === "all" ? "active" : ""}`}
                onClick={() => handleSelectCategory("all", true)}
              >
                ✨ ទាំងអស់ ({products.length} មុខ)
              </button>
              <span className="categories-total-pill">
                សរុប {rawCategories.length} ប្រភេទ
              </span>
            </div>
          </div>

          {/* Category Cards Grid (4 columns × 2 rows = 8 categories/page) */}
          {filteredCategories.length === 0 ? (
            <div className="no-products">
              <div className="no-products-icon">🗂️</div>
              <p>រកមិនឃើញប្រភេទទំនិញ «{catSearch}» ទេ</p>
              <button
                type="button"
                className="category-btn active"
                onClick={() => setCatSearch("")}
              >
                បង្ហាញប្រភេទទាំងអស់
              </button>
            </div>
          ) : (
            <>
              <div className="categories-grid">
                {paginatedCategories.map((cat) => {
                  const isActive =
                    selectedCategory !== "all" &&
                    selectedCategory.toLowerCase() === (cat.cat_name || "").toLowerCase();
                  return (
                    <button
                      type="button"
                      key={cat.cat_id || cat.cat_name}
                      className={`category-directory-card ${isActive ? "is-active" : ""}`}
                      onClick={() => handleSelectCategory(cat.cat_name, true)}
                    >
                      <div className="category-card-media">
                        <img
                          src={cat.previewImage}
                          alt=""
                          aria-hidden="true"
                          className="category-card-blur"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = "/logo512.png";
                          }}
                        />
                        <img
                          src={cat.previewImage}
                          alt={cat.cat_name}
                          className="category-card-img"
                          loading="lazy"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = "/logo512.png";
                          }}
                        />
                        <span className="category-count-badge">
                          {cat.productCount} មុខ
                        </span>
                        {isActive && (
                          <span className="category-selected-badge">កំពុងជ្រើស ✓</span>
                        )}
                      </div>

                      <div className="category-card-body">
                        <h2 className="category-card-name">{cat.cat_name}</h2>
                        <div className="category-card-footer">
                          <span className="category-card-price">
                            {cat.minPrice !== null
                              ? `ចាប់ពី $${cat.minPrice.toFixed(2)}`
                              : "មិនទាន់មានទំនិញ"}
                          </span>
                          <span className="category-card-action">មើលទំនិញ →</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <PaginationControls
                currentPage={safeCatPage}
                totalPages={totalCatPages}
                totalItems={filteredCategories.length}
                itemsPerPage={CATEGORIES_PER_PAGE}
                itemLabel="ប្រភេទទំនិញ"
                ariaLabel="ទំព័រប្រភេទទំនិញ"
                onPageChange={handleCatPageChange}
              />
            </>
          )}
        </div>
      </section>

      {/* Reuse CardProduct (4x2 grid + search + pagination) for Filtered Products */}
      <CardProduct
        controlledCategory={selectedCategory}
        onCategoryChange={(cat) => handleSelectCategory(cat, false)}
        prefetchedProducts={products}
        prefetchedCategories={prefetchedCategoryNames}
        externalLoading={loading}
        hideHeader
        hideCategoryFilter
        sectionTitleBanner={selectedBanner}
      />
    </div>
  );
};

export default Categories;

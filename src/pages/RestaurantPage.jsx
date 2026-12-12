import React, { useState, useMemo, useEffect, useLayoutEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import usePageStyles from "../hooks/usePageStyles";
import useDocumentTitle from "../hooks/useDocumentTitle";
import FrequentOrdersModal from "../components/shop/FrequentOrdersModal";
import ShopBanner from "../components/shop/ShopBanner";
import MenuList from "../components/shop/MenuList";
import ItemDetailModal from "../components/shop/ItemDetailModal";
import CheckoutBar from "../components/shop/CheckoutBar";
import FoodCategoryList, {
  ALL_CAT_SVG,
} from "../components/shop/FoodCategoryList";
import {
  restaurantBannerQuery,
  getRestaurantMenuBySlug,
} from "../api/restaurants";
import { getRestaurantCategoriesBySlug } from "../api/foodCategories";
import { useCart } from "../components/shop/CartContext";
import { applyTheme } from "../Themes/restaurantThemes";
import {
  CategoryBarSkeleton,
  ShopMenuSkeleton,
} from "../components/shop/ShopSkeletons";

function RestaurantLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100dvh",
        padding: 24,
        backgroundColor: "var(--t-bg, #0c0f14)",
        color: "var(--t-text, #fafaf4)",
        fontSize: 14,
      }}
    >
      در حال آماده‌سازی صفحه رستوران...
    </div>
  );
}

function RestaurantContent({ banner, bannerLoading, bannerError }) {
  const navigate = useNavigate();
  const { slug } = useParams();
  const cart = useCart();
  const location = useLocation();

  const [activeCategory, setActiveCategory] = useState("all");
  const [selectedItem, setSelectedItem] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isNearPageBottom, setIsNearPageBottom] = useState(false);
  const [frequentOpen, setFrequentOpen] = useState(false);

  const handleSelectItem = (item) => {
    setSelectedItem(item);
  };

  const handleCloseModal = () => setSelectedItem(null);

  const handleRestaurantSearch = (query) => {
    setSearchQuery(query);
    setActiveCategory("all");
  };

  const handleSeeAll = (catId) => {
    const id = String(catId);

    setSearchQuery("");
    setActiveCategory(id);

    setTimeout(() => {
      const topAnchor = document.getElementById("shop-menu-top");

      if (topAnchor) {
        const navH = document.querySelector(".navbar")?.offsetHeight ?? 0;
        const mainNavHeight = document.querySelector(".customer-nav")?.offsetHeight ?? 0;
        const y =
          topAnchor.getBoundingClientRect().top +
          window.pageYOffset -
          navH -
          mainNavHeight -
          12;

        window.scrollTo({
          top: y,
          behavior: "smooth",
        });
      }
    }, 80);
  };

  const fetchFoodDetails = async (id) => {
    const apiBase = import.meta.env.VITE_API_URL || "";
    const baseUrl = apiBase.replace(/\/api\/?$/, "");

    const res = await fetch(`${baseUrl}/api/public/food/${id}/details`);
    if (!res.ok) throw new Error("Failed loading details");
    return res.json();
  };

  useDocumentTitle(banner?.name || location.state?.restaurantName || "رستوران");

  const { data: categories = [] } = useQuery({
    queryKey: ["restaurantCategories", slug],
    queryFn: () => getRestaurantCategoriesBySlug(slug),
    enabled: !!slug,
  });

  const {
    data: menuData = [],
    isLoading: menuLoading,
    isError: menuError,
  } = useQuery({
    queryKey: ["restaurantMenu", slug],
    queryFn: () => getRestaurantMenuBySlug(slug),
    enabled: !!slug,
  });

  const { data: modalData, isLoading: modalLoading } = useQuery({
    queryKey: ["foodDetails", selectedItem?.id],
    queryFn: () => fetchFoodDetails(selectedItem.id),
    enabled: !!selectedItem?.id,
  });

  const categoriesWithAll = useMemo(() => {
    const apiCats = categories.map((c) => ({
      id: String(c.id),
      name: c.name,
      svgIcon: c.svgIcon,
    }));

    return [{ id: "all", name: "همه", svgIcon: ALL_CAT_SVG }, ...apiCats];
  }, [categories]);

  const handleCheckout = () => {
    if (!banner) return;

    const items = Array.from(cart.items.values());

    navigate("/checkout", {
      state: {
        restaurantId: banner.id,
        restaurantSlug: slug,
        tableCount: banner.tableCount,
        items,
        total: cart.total,
        count: cart.count,
      },
    });
  };

  useEffect(() => {
    document.body.classList.toggle("has-checkout", cart.count > 0);
    return () => {
      document.body.classList.remove("has-checkout");
    };
  }, [cart.count]);
  useLayoutEffect(() => {
    const root = document.documentElement;
    const hasCustomRestaurantTheme = Boolean(banner?.theme);

    // Only an explicitly assigned RestaurantTheme should isolate the shop
    // from the user's global light/dark mode. A null theme keeps the legacy
    // site-wide light/dark appearance.
    if (hasCustomRestaurantTheme) {
      root.dataset.restaurantThemeActive = "true";
    } else {
      delete root.dataset.restaurantThemeActive;
    }

    const removeTheme = applyTheme(root, banner?.theme);

    return () => {
      removeTheme?.();
      delete root.dataset.restaurantThemeActive;
    };
  }, [banner?.theme]);

  useEffect(() => {
    const checkIfNearBottom = () => {
      const scrollTop = window.scrollY || window.pageYOffset;
      const viewportHeight = window.innerHeight;
      const fullHeight = document.documentElement.scrollHeight;
      const threshold = 120;

      const nearBottom = scrollTop + viewportHeight >= fullHeight - threshold;

      setIsNearPageBottom(nearBottom);
    };

    checkIfNearBottom();

    window.addEventListener("scroll", checkIfNearBottom, { passive: true });
    window.addEventListener("resize", checkIfNearBottom);

    return () => {
      window.removeEventListener("scroll", checkIfNearBottom);
      window.removeEventListener("resize", checkIfNearBottom);
    };
  }, []);

  if (bannerError) return <div>Error loading restaurant data</div>;
  if (bannerLoading) return <RestaurantLoading />;

  return (
    <div>
      <ShopBanner
        banner={banner}
        searchValue={searchQuery}
        onSearchChange={handleRestaurantSearch}
        onSearchSubmit={handleRestaurantSearch}
        onReorderClick={() => setFrequentOpen(true)}
      />

      <div id="shop-menu-top" className="res-menu-wrapper">
        {menuLoading ? (
          <CategoryBarSkeleton />
        ) : !menuError && categories.length > 0 ? (
          <FoodCategoryList
            categories={categoriesWithAll}
            activeCategory={activeCategory}
            setActiveCategory={setActiveCategory}
          />
        ) : null}

        {menuLoading ? (
          <ShopMenuSkeleton
            sectionCount={2}
            cardsPerSection={4}
            vertical={activeCategory !== "all" || searchQuery.trim().length > 0}
          />
        ) : (
          <MenuList
            menuData={menuData}
            isLoading={menuLoading}
            isError={menuError}
            activeCategory={activeCategory}
            onSelectItem={handleSelectItem}
            onSeeAll={handleSeeAll}
            categories={categoriesWithAll}
            setActiveCategory={setActiveCategory}
            searchQuery={searchQuery}
          />
        )}

        {cart.count > 0 && isNearPageBottom && (
          <div className="checkout-safe-spacer" />
        )}
      </div>

      {selectedItem && modalLoading && (
        <div className="modal-loading">در حال بارگذاری...</div>
      )}

      {selectedItem && modalData && (
        <ItemDetailModal
          item={{
            ...selectedItem,
            ...modalData,
            voters:
              selectedItem?.voters ??
              selectedItem?.votersCount ??
              modalData?.voters ??
              modalData?.votersCount,
            rating: selectedItem?.rating ?? modalData?.rating,
          }}
          onClose={handleCloseModal}
          onSelectComboFood={handleSelectItem}
        />
      )}

      <FrequentOrdersModal
        open={frequentOpen}
        slug={slug}
        onClose={() => setFrequentOpen(false)}
        onSelectFood={handleSelectItem}
      />

      <CheckoutBar
        count={cart.count}
        total={cart.total}
        onCheckout={handleCheckout}
      />
    </div>
  );
}

function RestaurantPage() {
  const { slug } = useParams();
  const stylesReady = usePageStyles("/shop.css");
  const bannerQuery = useQuery(restaurantBannerQuery(slug));

  // Mark the public shop route. Theme isolation is enabled separately only
  // after RestaurantContent confirms that a custom theme was assigned.
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.restaurantShop = "true";

    return () => {
      delete root.dataset.restaurantShop;
    };
  }, []);

  // Do not mount unstyled restaurant markup: shop.css is loaded dynamically.
  // This minimal placeholder is styled inline, so even the first paint is stable.
  if (!stylesReady) {
    return <RestaurantLoading />;
  }

  return (
    <RestaurantContent
      banner={bannerQuery.data}
      bannerLoading={bannerQuery.isLoading}
      bannerError={bannerQuery.isLoadingError}
    />
  );
}

export default RestaurantPage;

import { useEffect } from "react";
import CustomerNav from "./components/common/CustomerNav";
import useCustomerWideLayout from "./hooks/useCustomerWideLayout";
import "./assets/css/customer-desktop.css";
// src/App.jsx
import { Routes, Route, useLocation } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { ThemeProvider } from "./context/ThemeContext.jsx";

import MusicPlayerPage from "./pages/Admin/MusicPlayerPage";
import AdminPage from "./pages/Admin/AdminPage";
import BillsPage from "./pages/BillsPage";
import BlogPage from "./pages/BlogPage";
import BlogPostPage from "./pages/BlogPostPage";
import BlogPostEditorPage from "./pages/Admin/BlogPostEditorPage";
import BlogResultPage from "./pages/BlogResultPage";
import ChangePasswordPage from "./pages/Authentication/ChangePasswordPage";
import ChangePhone from "./pages/Authentication/ChangePhone";
import CheckoutPage from "./pages/CheckoutPage";
import FavoritesPage from "./pages/FavoritesPage";
import ForgotPassword from "./pages/Authentication/ForgotPassword";
import HomePage from "./pages/HomePage";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/Authentication/LoginPage";
import MusicPage from "./pages/MusicPage";
import NotFoundPage from "./pages/Errors/NotFoundPage";
import Orders from "./pages/OrdersPage";
import PopularFoodsBrowsePage from "./pages/PopularFoodsBrowsePage";
import ProfilePage from "./pages/Authentication/ProfilePage";
import RecentOrdersBrowsePage from "./pages/RecentOrdersBrowsePage";
import RegisterPage from "./pages/Authentication/RegisterPage";
import RegisterRestaurantPage from "./pages/RegisterRestaurantPage";
import RestaurantPage from "./pages/RestaurantPage";
import RestaurantsBrowsePage from "./pages/RestaurantsBrowsePage";
import RestaurantStatusPage from "./pages/Errors/RestaurantStatusPage";
import UnauthorizedPage from "./pages/Errors/UnauthorizedPage";
import StandalonePageChrome from "./components/common/StandalonePageChrome";
import SubscriptionsPage from "./pages/SubscriptionsPage";
import UserProfileForm from "./components/common/UserProfileForm";
import FoodCommentsPage from "./pages/FoodCommentsPage";
import MyCommentsPage from "./pages/MyCommentsPage";
import ScrollToTop from "./components/common/ScrollToTop";
// import { markPendingCounterOrder } from "./utils/pendingPaymentStore"; // was "./components/common/PendingPaymentBanner"
import PendingPaymentBanner from "./components/common/PendingPaymentBanner";

import MobileNav from "./components/common/MobileNav";
import ProtectedRoute from "./components/common/ProtectedRoute";
import {
  DrawerStateProvider,
  useDrawerState,
} from "./context/DrawerStateContext";
import { CartProvider } from "./components/shop/CartContext";
import RestaurantSwitchConfirmModal from "./components/shop/RestaurantSwitchConfirmModal";
import { AdminNotificationProvider } from "./notifications/AdminNotificationProvider";
import RestaurantInfoPage from "./pages/RestaurantInfoPage";

// --- Page wrapper for 3D depth animation ---
// (defined ONCE, at module scope, outside App)
function PageWrapper({ children, hideMobileNav, removePadding, customerLayout, showCustomerNav }) {
  const { isDrawerOpen, setDrawerOpen } = useDrawerState();
  const isWide = useCustomerWideLayout();
  const showWideNav = isWide && showCustomerNav;
  const drawerOpen = isDrawerOpen && !(isWide && customerLayout);

  useEffect(() => {
    if (isWide && customerLayout) setDrawerOpen(false);
  }, [isWide, customerLayout, setDrawerOpen]);

  return (
    <>
      <div className={`page-background ${drawerOpen ? "is-visible" : ""}`} />

      <div className={`app-shell ${customerLayout ? "customer-shell" : ""} ${showWideNav ? "customer-shell--with-nav" : ""} ${drawerOpen ? "app-shell--shifted" : ""}`}>
        {showWideNav && <CustomerNav />}
        <div
          className="app-shell__content"
          style={{ paddingBottom: removePadding ? "0px" : undefined }}
        >
          {children}
        </div>

        {!hideMobileNav && !(isWide && customerLayout) && <MobileNav />}
      </div>
    </>
  );
}

// --- Single App component ---
export default function App() {
  const { pathname } = useLocation();

  // "/orders/bill" hides the mobile nav on the receipt view
  const NAV_HIDE_PREFIXES = [
    "/admin",
    "/checkout",
    "/landing",
    "/restaurant",
    "/orders/bill",
    "/music",
    "/favorites",
    "/blog",
    "/subscriptions",
  ];

  // 3. Added "/orders/bill" so the app shell doesn't add blank padding at the bottom
  const NO_PADDING_PREFIXES = [
    "/landing",
    "/blog",
    "/orders/bill",
    "/subscriptions",
  ];

  const authRoutes = [
    "/login", "/register", "/forgot-password", "/change-phone",
    "/change-password", "/profile/edit", "/register-restaurant",
  ];
  const isAuthRoute = authRoutes.includes(pathname.toLowerCase().replace(/\/+$/, ""));
  const customerLayout = isAuthRoute ||
    /^\/(home|restaurants?|foods|orders|comments|favorites|checkout|profile|restaurant-status|unauthorized|not-found)(\/|$)/i.test(pathname);
  const isRestaurantFlow = pathname.startsWith("/restaurant/");
  const hideMobileNav =
    isAuthRoute || pathname === "/" ||
    (NAV_HIDE_PREFIXES.some((prefix) => pathname.startsWith(prefix)) &&
      !pathname.startsWith("/restaurants"));

  const removePadding = isAuthRoute || NO_PADDING_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix),
  );

  return (
    <> <ThemeProvider>
      {/* موقعیتش اینجاست (داخل کامپوننت، سطح بالای return) نه بیرون از App —
          چون بیرون از یک کامپوننت، JSX هیچ‌وقت رندر نمی‌شه */}
      <Toaster
        position="top-center"
        containerStyle={{ zIndex: 2000 }}
        toastOptions={{
          style: {
            fontFamily: "Vazirmatn",
            background: "var(--t-surface)",
            color: "var(--t-text)",
            border: "1px solid var(--t-border)",
          },
        }}
      />
      <AdminNotificationProvider>
        <DrawerStateProvider>
          <CartProvider>
            <ScrollToTop />
            <PendingPaymentBanner />
            <PageWrapper
              customerLayout={customerLayout}
              showCustomerNav={customerLayout && !isAuthRoute && !isRestaurantFlow}
              hideMobileNav={hideMobileNav}
              removePadding={removePadding}
            >
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute
                      roles={[
                        "admin",
                        "owner",
                        "author",
                        "editor",
                        "contributor",
                      ]}
                      checkPendingOwner
                    >
                      <AdminPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/music"
                  element={
                    <ProtectedRoute roles={["owner"]}>
                      <MusicPlayerPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/blog/post-editor/:id"
                  element={
                    <ProtectedRoute
                      roles={[
                        "admin",
                        "owner",
                        "author",
                        "editor",
                        "contributor",
                      ]}
                    >
                      <BlogPostEditorPage />
                    </ProtectedRoute>
                  }
                />
                <Route path="/blog" element={<BlogPage />} />
                <Route path="/blogresult" element={<BlogResultPage />} />
                <Route path="/blog/:slug" element={<BlogPostPage />} />
                <Route
                  path="/change-password"
                  element={<ChangePasswordPage />}
                />
                <Route path="/change-phone" element={<ChangePhone />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/favorites" element={<FavoritesPage />} />
                <Route
                  path="/foods/:foodId/comments"
                  element={<FoodCommentsPage />}
                />
                <Route
                  path="/foods/popular"
                  element={<PopularFoodsBrowsePage />}
                />
                <Route
                  path="/foods/popular/:categoryId"
                  element={<PopularFoodsBrowsePage />}
                />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/home" element={<HomePage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/not-found" element={<NotFoundPage />} />
                <Route path="/orders" element={<Orders />} />
                <Route
                  path="/orders/recent"
                  element={<RecentOrdersBrowsePage />}
                />
                <Route path="/orders/bill/:id" element={<BillsPage />} />
                <Route path="/comments" element={<MyCommentsPage />} />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute roles={["customer", "admin", "owner"]}>
                      <ProfilePage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/profile/edit"
                  element={
                    <ProtectedRoute roles={["customer", "admin", "owner"]}>
                      <StandalonePageChrome>
                        <UserProfileForm />
                      </StandalonePageChrome>
                    </ProtectedRoute>
                  }
                />
                <Route path="/register" element={<RegisterPage />} />
                <Route
                  path="/register-restaurant"
                  element={
                    <ProtectedRoute checkPendingOwner>
                      <RegisterRestaurantPage />
                    </ProtectedRoute>
                  }
                />
                <Route path="/restaurant/:slug" element={<RestaurantPage />} />
                <Route path="/restaurant/:slug/music" element={<MusicPage />} />
                <Route path="/restaurant/:slug/info" element={<RestaurantInfoPage />} />
                <Route
                  path="/restaurants"
                  element={<RestaurantsBrowsePage />}
                />
                <Route
                  path="/restaurant-status"
                  element={
                    <ProtectedRoute>
                      <RestaurantStatusPage />
                    </ProtectedRoute>
                  }
                />
                <Route path="/subscriptions" element={<SubscriptionsPage />} />
                <Route path="/unauthorized" element={<UnauthorizedPage />} />
                {/* 404 Catch-All Route */}
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </PageWrapper>
            <RestaurantSwitchConfirmModal />
          </CartProvider>
        </DrawerStateProvider>
      </AdminNotificationProvider>
     </ThemeProvider> </>
  );
}

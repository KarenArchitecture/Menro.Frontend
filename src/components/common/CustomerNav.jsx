import { useEffect, useRef, useState } from "react";
import { Bell, ChevronDown, CircleHelp, Headphones, Heart, House, MapPin, Moon, Search, ShoppingBag, Sun, UserRound } from "lucide-react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";
import useRequireLogin from "../../hooks/useRequireLogin";
import { toPersianDigits } from "../../utils/persianNumbers";
import { useCart } from "../shop/CartContext";
import { useGlobalUI } from "./GlobalUI";
import ProtectedActionModal from "./ProtectedActionModal";

export default function CustomerNav() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { count } = useCart();
  const { isLight, toggleTheme } = useTheme();
  const { requireLogin, open, closeModal, goToLogin, modalProps } = useRequireLogin();
  const { alertModal } = useGlobalUI();
  const [notifications, setNotifications] = useState(true);
  const options = useRef(null);
  const summary = useRef(null);

  useEffect(() => {
    const dismissOutside = (event) => {
      if (options.current && !options.current.contains(event.target)) {
        options.current.open = false;
      }
    };
    document.addEventListener("pointerdown", dismissOutside);
    return () => document.removeEventListener("pointerdown", dismissOutside);
  }, []);

  function showComingSoon(title) {
    if (options.current) options.current.open = false;
    alertModal({ title, message: "این بخش به‌زودی در دسترس قرار می‌گیرد." });
  }

  function openProfile(event) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    requireLogin({
      type: "profile",
      returnUrl: "/profile",
      onAuthenticated: () => navigate("/profile"),
    });
  }

  return (
    <>
      <nav className="customer-nav" aria-label="منوی اصلی منرو" dir="rtl">
        <div className="customer-nav__inner">
          <Link to="/home" className="customer-nav__brand">منرو</Link>
          <ul className="customer-nav__links">
            <li><NavLink to="/home" end><House aria-hidden="true" />خانه</NavLink></li>
            <li><button type="button" onClick={() => showComingSoon("موقعیت")}><MapPin aria-hidden="true" />موقعیت</button></li>
            <li>
              <NavLink to="/orders" className={({ isActive }) => isActive || pathname === "/checkout" ? "active" : ""}>
                <ShoppingBag aria-hidden="true" />سفارش‌ها
                {count > 0 && <span className="customer-nav__count">{toPersianDigits(count)}</span>}
              </NavLink>
            </li>
            <li><NavLink to="/profile" onClick={openProfile}><UserRound aria-hidden="true" />حساب کاربری</NavLink></li>
            <li><NavLink to="/favorites"><Heart aria-hidden="true" />علاقه‌مندی‌ها</NavLink></li>
          </ul>
          <details
            ref={options}
            key={pathname}
            className="customer-nav__options"
            onKeyDown={(event) => {
              if (event.key === "Escape" && event.currentTarget.open) {
                event.currentTarget.open = false;
                summary.current?.focus();
              }
            }}
          >
            <summary ref={summary}>بیشتر <ChevronDown aria-hidden="true" /></summary>
            <div className="customer-nav__panel">
              <button type="button" onClick={() => showComingSoon("پشتیبانی")}>
                <Headphones aria-hidden="true" /> پشتیبانی
              </button>
              <a href="/home#restaurant-search"><Search aria-hidden="true" /> جستجو</a>
              <a href="/#faq-title"><CircleHelp aria-hidden="true" /> سوالات متداول</a>
              <button type="button" onClick={toggleTheme} aria-pressed={isLight}>
                {isLight ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />} تم منرو
                <span>{isLight ? "روشن" : "تاریک"}</span>
              </button>
              <button type="button" onClick={() => setNotifications((enabled) => !enabled)} aria-pressed={notifications}>
                <Bell aria-hidden="true" /> اعلانات
                <span>{notifications ? "فعال" : "غیرفعال"}</span>
              </button>
            </div>
          </details>
        </div>
      </nav>
      <ProtectedActionModal
        open={open}
        onClose={closeModal}
        onLogin={() => { closeModal(); goToLogin(); }}
        {...modalProps}
      />
    </>
  );
}

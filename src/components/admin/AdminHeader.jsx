import { useRef, useState } from "react";
import { ChevronDown, Moon, Sun } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
// import SearchBar from "../common/SearchBar"; // 🔕 Search disabled for now
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { FaMusic } from "react-icons/fa";

let musicPlayerWindowRef = null;

export default function AdminHeader({
  isLoading = false, // show placeholders while fetching (دلخواه)
  onHamburger,
  sidebarOpen,
}) {
  // 🔕 Search disabled for now
  // const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  // const inputRef = useRef(null);

  // (keep refs only if you want, otherwise remove both lines above & this line)
  const { isLight, toggleTheme } = useTheme();
  const navigate = useNavigate();
  // Admin profile
  const { user, avatarUrl, logout } = useAuth();
  const [accountOpen, setAccountOpen] = useState(false);
  const accountButton = useRef(null);
  const displayName = user?.fullName || "کاربر ناشناس";
  const displayAvatar = avatarUrl || "/images/avatar-placeholder.png";
  // موزیک‌پلیر و خرید اشتراک فقط مخصوص Owner (نه Admin، نه بقیه‌ی نقش‌ها)
  const isOwner = (user?.roles || []).some((r) => r.toLowerCase() === "owner");

  // 🔕 Search disabled for now
  /*
  useEffect(() => {
    if (mobileSearchOpen && inputRef.current) {
      inputRef.current.focus();
    }
    const onKey = (e) => e.key === "Escape" && setMobileSearchOpen(false);
    if (mobileSearchOpen) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileSearchOpen]);

  const handleMobileSearchSubmit = (e) => {
    e.preventDefault();
    const q = inputRef.current?.value?.trim();
    if (q) console.log("Searching for:", q);
    setMobileSearchOpen(false);
  };
  */
  const handleOpenMusicPlayer = () => {
    if (musicPlayerWindowRef && !musicPlayerWindowRef.closed) {
      // تب از قبل بازه → فقط فوکوس کن، هیچ url ای پاس نده تا ریلود نشه
      musicPlayerWindowRef.focus();
    } else {
      // تبی وجود نداره یا بسته شده → تازه باز کن
      musicPlayerWindowRef = window.open("/admin/music", "musicPlayerWindow");
    }
  };

  return (
    <header className="main-header">
      <button
        type="button"
        className="admin-hamburger"
        aria-expanded={sidebarOpen}
        aria-controls="admin-sidebar"
        onClick={onHamburger}
        aria-label="باز کردن منو"
      >
        <i className="fas fa-bars" />
      </button>

      {/*  Desktop / tablet search disabled for now */}
      {/*
      <div className="search-bar-wrap">
        <SearchBar placeholder="جستجو..." />
      </div>
      */}

      {/* ✅ Buy subscription button (no action for now) */}
      {isOwner && (
        <div className="admin-header-actions">
          <button
            type="button"
            className="admin-music-btn"
            onClick={handleOpenMusicPlayer}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <FaMusic />
            موزیک پلیر
          </button>

          <button
            type="button"
            className="admin-subscribe-btn"
            aria-label="خرید اشتراک"
            onClick={() => navigate("/subscriptions")}
          >
            خرید اشتراک
          </button>
        </div>
      )}

      {/* User info (greeting + avatar) */}
      <div className="user-info">
        <button
          type="button"
          className="admin-theme-toggle"
          onClick={toggleTheme}
          aria-label="حالت روشن"
          aria-pressed={isLight}
          title={isLight ? "تغییر به حالت تاریک" : "تغییر به حالت روشن"}
        >
          {isLight ? <Moon size={18} aria-hidden /> : <Sun size={18} aria-hidden />}
        </button>
        <div
          className="admin-account"
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setAccountOpen(false);
          }}
          onKeyDown={(event) => {
            if (event.key !== "Escape" || !accountOpen) return;
            event.stopPropagation();
            setAccountOpen(false);
            accountButton.current?.focus();
          }}
        >
          <button
            ref={accountButton}
            type="button"
            className="admin-account__trigger"
            aria-expanded={accountOpen}
            aria-controls="admin-account-actions"
            onClick={() => setAccountOpen((open) => !open)}
          >
            <img
              src={displayAvatar}
              alt=""
              className="user-avatar"
              onError={(event) => {
                event.currentTarget.src = "/images/profile-default.jpg";
              }}
            />
            <span title={displayName}>
              {isLoading ? "در حال بارگذاری..." : <>خوش آمدید، {displayName}</>}
            </span>
            <ChevronDown size={16} aria-hidden="true" />
          </button>
          <div id="admin-account-actions" className="admin-account__dropdown" hidden={!accountOpen}>
            <button type="button" onClick={() => { setAccountOpen(false); logout("/home"); }}>
              خروج از حساب
            </button>
          </div>
        </div>

        {/*  Mobile search icon disabled for now */}
        {/*
        <button
          className="admin-search-icon"
          aria-label="جستجو"
          onClick={() => setMobileSearchOpen(true)}
        >
          <i className="fas fa-search" />
        </button>
        */}
      </div>

      {/*  Mobile search overlay disabled for now */}
      {/*
      {mobileSearchOpen && (
        <div className="search-overlay" role="dialog" aria-modal="true">
          <div
            className="search-overlay-backdrop"
            onClick={() => setMobileSearchOpen(false)}
          />
          <form
            className="search-overlay-bar"
            onSubmit={handleMobileSearchSubmit}
          >
            <button
              type="button"
              className="search-overlay-close"
              aria-label="بستن"
              onClick={() => setMobileSearchOpen(false)}
            >
              <i className="fas fa-times" />
            </button>

            <input
              ref={inputRef}
              type="text"
              placeholder="جستجو..."
              className="search-overlay-input"
              dir="rtl"
            />

            <button
              type="submit"
              className="search-overlay-submit"
              aria-label="جستجو"
            >
              <i className="fas fa-search" />
            </button>
          </form>
        </div>
      )}
      */}
    </header>
  );
}

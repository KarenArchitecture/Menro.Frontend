// src/components/common/AdBanner.jsx
import React, { useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import resolveFileUrl from "../../utils/resolveFileUrl";
import {
  getRandomAdBanner,
  postAdImpression,
  postAdClick,
} from "../../api/restaurantAds";
import StateMessage from "./StateMessage";
import { Link } from "react-router-dom";
import SmartImage from "./SmartImage";
import { BannerSkeleton } from "../home/HomeSkeletons";
import BackIcon from "../icons/BackIcon";
import { useAuth } from "../../context/AuthContext";
import "../../assets/css/styles-adbanner.css";

const excludedAdsByAccount = new Map();

// Simple lock/queue to prevent concurrent banners from picking same AdId
let _bannerQueue = Promise.resolve();
function withBannerLock(fn) {
  const run = _bannerQueue.then(fn, fn);
  _bannerQueue = run.then(
    () => {},
    () => {},
  );
  return run;
}

// Only allow absolute URLs (http/https) or absolute paths (/...)
// Everything else (like "namakdoon") is ignored to prevent wrong routing.
function normalizeTargetUrl(raw) {
  const t = raw?.trim();
  if (!t) return null;
  if (/^https?:\/\//i.test(t)) return t;
  if (t.startsWith("/")) return t;
  return null;
}

export default function AdBanner({
  slotKey, // unique per banner slot

  // Static mode
  imageSrc,
  title,
  subtitle,
  href,

  // Style
  overlay = 0.45,
  height = 260,
  objectPosition = "center",
  maxWidth = 920,
  fallbackImage = "/images/ads/banner-placeholder.jpg",
}) {
  const isStatic = !!imageSrc || !!title || !!subtitle || !!href;

  const { user, loading: authLoading } = useAuth();
  const accountId = user?.id ?? null;

  const { mutate: sendImpression } = useMutation({
    mutationFn: ({ adId, token }) => postAdImpression(adId, token),
  });

  const { mutate: sendClick } = useMutation({
    mutationFn: (adId) => postAdClick(adId),
  });

  const {
    data: ad,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["adBannerRandom", accountId, slotKey ?? "default"],
    enabled: !isStatic && !!slotKey && !authLoading,

    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    staleTime: 90 * 60 * 1000,

    queryFn: () =>
      withBannerLock(async () => {
        const excludes = excludedAdsByAccount.get(accountId) ?? new Set();
        excludedAdsByAccount.set(accountId, excludes);
        const res = await getRandomAdBanner([...excludes]);
        if (res?.adId) excludes.add(res.adId);
        return res;
      }),
  });

  const resolveImg = (url) => resolveFileUrl(url, fallbackImage);

  // Impression tracking
  const rootRef = useRef(null);
  const adId = ad?.adId;
  const impressionToken = ad?.impressionToken;

  useEffect(() => {
    const el = rootRef.current;
    if (isStatic || !el || !adId || !impressionToken) return;

    // MRC display viewability baseline: at least 50% in view for one second.
    const viewRatio = 0.5;
    const viewMs = 1000;
    let timer = null;
    let inView = false;
    let reported = false;

    function updateTimer() {
      if (!inView || document.visibilityState !== "visible") {
        clearTimeout(timer);
        timer = null;
        return;
      }
      if (reported || timer !== null) return;

      timer = setTimeout(() => {
        timer = null;
        if (!inView || document.visibilityState !== "visible") return;
        reported = true;
        sendImpression({ adId, token: impressionToken });
      }, viewMs);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        inView = entry.isIntersecting && entry.intersectionRatio >= viewRatio;
        updateTimer();
      },
      { threshold: viewRatio },
    );
    observer.observe(el);
    document.addEventListener("visibilitychange", updateTimer);

    return () => {
      clearTimeout(timer);
      observer.disconnect();
      document.removeEventListener("visibilitychange", updateTimer);
    };
  }, [isStatic, adId, impressionToken, sendImpression]);

  // ---- UI states ----
  if (!isStatic && isLoading) {
    return <BannerSkeleton height={height} />;
  }

  if (!isStatic && isError) {
    return (
      <section className="single-banner">
        <StateMessage kind="error" title="خطا در دریافت بنر">
          خطایی در دریافت بنر رخ داده است.
          <div className="state-message__action">
            <button onClick={() => refetch()}>دوباره تلاش کنید</button>
          </div>
        </StateMessage>
      </section>
    );
  }

  // if (!isStatic && !ad) {
  //   return (
  //     <section className="single-banner">
  //       <StateMessage kind="empty" title="موردی یافت نشد">
  //         هیچ بنری برای نمایش وجود ندارد.
  //       </StateMessage>
  //     </section>
  //   );
  // }
  // ✅ If no ad exists, render nothing (no ugly empty state in feed)
  if (!isStatic && !ad) return null;

  // Final computed content
  const finalImg = isStatic
    ? imageSrc
    : resolveImg(ad?.imageUrl) || fallbackImage;
  const finalTitle = isStatic ? (title ?? "") : (ad?.restaurantName ?? "");
  const finalSubtitle = isStatic
    ? (subtitle ?? "")
    : (ad?.commercialText ?? "");

  const safeTarget = isStatic ? href : normalizeTargetUrl(ad?.targetUrl);
  const finalHref = isStatic
    ? href
    : (safeTarget ?? (ad?.slug ? `/restaurant/${ad.slug}` : undefined));

  const Wrapper = finalHref ? Link : "div";

  const styleVars = {
    "--overlay-opacity": overlay,
    "--banner-height":
      typeof height === "number" ? `${height}px` : height || "auto",
    "--banner-max-w":
      typeof maxWidth === "number" ? `${maxWidth}px` : maxWidth || "100%",
    "--object-position": objectPosition,
  };

  const ImgWrapper = (
    <div className="banner-content">
      <SmartImage
        src={finalImg}
        fallback={fallbackImage}
        alt={finalTitle || "بنر تبلیغاتی"}
        className="single-banner-img"
        lazy={true}
      />

      <div className="banner-overlay" aria-hidden="true" />

      {(finalTitle || finalSubtitle) && (
        <div className="banner-text banner-text--right">
          {finalTitle && <h2 className="banner-title">{finalTitle}</h2>}

          {finalSubtitle && (
            <p className="banner-sub">
              <span>{finalSubtitle}</span>
              <BackIcon />
            </p>
          )}
        </div>
      )}
    </div>
  );

  return (
    <section
      ref={isStatic ? undefined : rootRef}
      className="single-banner"
      aria-label={finalTitle || "Ad banner"}
      style={styleVars}
    >
      {finalHref ? (
        <Wrapper
          to={finalHref}
          className="banner-link"
          onClick={() => {
            if (!isStatic && ad?.adId) sendClick(ad.adId);
          }}
        >
          {ImgWrapper}
        </Wrapper>
      ) : (
        ImgWrapper
      )}
    </section>
  );
}

// src/components/checkout/AddonsEditModal.jsx
import React, { useEffect, useRef, useState } from "react";
import ReactDOM from "react-dom";
import { useCart } from "../shop/CartContext";
import usePageStyles from "../../hooks/usePageStyles";
import BackIcon from "../icons/BackIcon";
import MokhalafatIcon from "../icons/MokhalafatIcon";

const toPersianDigits = (v) =>
    v === null || v === undefined
        ? "۰"
        : String(v).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);

const AddonScrollPicker = ({ value = 0, onChange, max = 99 }) => {
    const scrollRef = useRef(null);
    const isFirstRender = useRef(true);
    const numbers = Array.from({ length: max + 1 }, (_, i) => i);
    if (value > max) numbers.push(value);

    useEffect(() => {
        const box = scrollRef.current;
        const item = box?.children[Math.min(value, max + 1)];
        if (!box || !item) return;

        // Scroll ONLY the picker sideways, so the modal and the page never move.
        const offset =
            item.getBoundingClientRect().left -
            box.getBoundingClientRect().left -
            (box.clientWidth - item.offsetWidth) / 2;

        box.scrollTo({
            left: box.scrollLeft + offset,
            // no animation when the modal opens, smooth only when the user taps
            behavior: isFirstRender.current ? "instant" : "smooth",
        });
        isFirstRender.current = false;
    }, [value, max]);

    return (
        <div className="aem-qty-scroll" ref={scrollRef} dir="ltr">
            {numbers.map((num) => (
                <button
                    key={num}
                    type="button"
                    className={`aem-qty-item ${value === num ? (num === 0 ? "active-0" : "active-n") : ""
                        }`}
                    onClick={() => onChange(num)}
                >
                    {toPersianDigits(num)}
                </button>
            ))}
        </div>
    );
};

export default function AddonsEditModal({ open, itemId, onClose }) {
    usePageStyles("/addons-edit-modal.css");

    const cart = useCart();
    const [isActive, setIsActive] = useState(false);

    useEffect(() => {
        if (!open) return;
        const t = setTimeout(() => setIsActive(true), 10);
        document.body.classList.add("modal-open");
        return () => {
            clearTimeout(t);
            document.body.classList.remove("modal-open");
        };
    }, [open]);

    const handleClose = () => {
        setIsActive(false);
        setTimeout(() => onClose?.(), 250);
    };

    const cartItem = cart.items.find((item) => item.id === itemId);

    const fmt = (n) => (Number(n) || 0).toLocaleString("fa-IR");

    const handleAddonQtyChange = (addonId, newQty) => {
        const nextAddons = cartItem.addons.filter((a) => a.foodAddonId !== addonId);
        if (newQty > 0) nextAddons.push({ foodAddonId: addonId, quantity: newQty });

        cart.setItem({
            foodId: cartItem.foodId,
            variantId: cartItem.variantId,
            quantity: cartItem.quantity,
            addons: nextAddons,
        });
    };

    if (!open) return null;

    const modalUI = (
        <>
            <div
                className={`aem-backdrop ${isActive ? "active" : ""}`}
                onClick={handleClose}
            />
            <div className={`aem-modal ${isActive ? "active" : ""}`} dir="rtl">
                <div className="aem-header">
                    <button
                        type="button"
                        className="aem-back-btn"
                        onClick={handleClose}
                        aria-label="بستن"
                    >
                        <BackIcon />
                    </button>
                    <div className="aem-title-group">
                        <MokhalafatIcon />
                        <span className="aem-title">مخلفات سفارش</span>
                    </div>
                </div>

                <div className="aem-body">
                    {cartItem?.availableAddons?.length ? (
                        <section className="aem-food-card">
                            <h3 className="aem-food-title">{cartItem.foodName}</h3>
                            <div className="aem-variant-block">
                                <div className="aem-variant-row">
                                    <span className="aem-variant-name">{cartItem.variantName || cartItem.foodName}</span>
                                    <span className="aem-variant-price">
                                        {fmt(cartItem.lineTotal)}{" "}
                                        <span className="currency">تومان</span>
                                    </span>
                                    <span className="aem-variant-qty">
                                        {toPersianDigits(cartItem.quantity)}
                                    </span>
                                </div>

                                <div className="aem-addons-head">
                                    <MokhalafatIcon />
                                    <span>مخلفات</span>
                                </div>

                                <ul className="aem-addons-list">
                                    {cartItem.availableAddons.map((addon) => (
                                        <li
                                            key={addon.foodAddonId}
                                            className={`aem-addon-row ${addon.quantity > 0 ? "checked" : ""}`}
                                        >
                                            <div className="aem-addon-name">{addon.name}</div>
                                            <div className="aem-addon-price-amount">
                                                <div className="aem-addon-price">
                                                    <span>{fmt(addon.extraPrice * (addon.quantity || 1))}</span>
                                                    <span className="currency">تومان</span>
                                                </div>
                                                <AddonScrollPicker
                                                    value={addon.quantity}
                                                    onChange={(quantity) => handleAddonQtyChange(addon.foodAddonId, quantity)}
                                                />
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </section>
                    ) : (
                        <p className="aem-empty">مخلفاتی برای این آیتم وجود ندارد.</p>
                    )}
                </div>
            </div>
        </>
    );

    return ReactDOM.createPortal(modalUI, document.body);
}
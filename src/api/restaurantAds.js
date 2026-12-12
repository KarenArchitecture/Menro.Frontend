import publicAxios from "./publicAxios";
import { createAuthenticatedAxios } from "./createAuthenticatedAxios";

const impressionAxios = createAuthenticatedAxios({
    baseURL: `${import.meta.env.VITE_API_URL}/public`,
    requireAuth: false,
});

const RESTAURANT_URL = "/restaurant";

export const getFeaturedRestaurants = (take = 10) =>
    publicAxios
        .get(`${RESTAURANT_URL}/featured`, {
        params: { take },
        })
        .then((r) => r.data);

// exclude = AdIds (RestaurantAd.Id)
export const getRandomAdBanner = async (excludeAdIds = []) => {
    const res = await impressionAxios.get(`${RESTAURANT_URL}/ad-banner/random`, {
        params: {
        exclude: excludeAdIds.length ? excludeAdIds.join(",") : undefined,
        },
        validateStatus: (s) => (s >= 200 && s < 300) || s === 204,
    });

    if (res.status === 204) return null;
    return res.data;
};

export const postAdImpression = (adId, token) =>
    impressionAxios.post(`${RESTAURANT_URL}/ad-banner/${adId}/impression`, { token });

export const postAdClick = (adId) =>
    publicAxios.post(`${RESTAURANT_URL}/ad-banner/${adId}/click`);

export const postCarouselClick = (adId) =>
    publicAxios.post(`${RESTAURANT_URL}/carousel/${adId}/click`);

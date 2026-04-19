const BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://localhost:5000";
export const USER_ID = process.env.EXPO_PUBLIC_DEFAULT_USER_ID ?? "local-user-1";

// ── Types ──────────────────────────────────────────────────────────────────────

export type ItemType = "Site" | "Food" | "Artisan";

export type RecommendationItem = {
    id: string;
    type: ItemType;
    name: string;
    image: string;
    lat?: number;
    lon?: number;
    address?: string;
};

export type PlaceDetail = {
    name: string;
    extract: string;
    wiki_url: string;
    image: string;
};

export type Suggestion = {
    id: string;
    displayName: string;
    coords: [number, number];
};

export type RouteResult = {
    distance_m: number;
    duration_s: number;
    bbox: { minLon: number; maxLon: number; minLat: number; maxLat: number };
    static_map_url: string;
};

export type SavedItem = {
    id: number;
    user_id: string;
    item_id: string;
    item_type: ItemType;
    name: string;
    image_url: string;
    lat?: number;
    lon?: number;
    saved_at: number;
};

export type UserProfile = {
    id: string;
    name: string;
    interests: string[];
    created_at: number;
};

export type Event = {
    id: number;
    title: string;
    description: string;
    category: string;
    venue: string;
    lat: number;
    lon: number;
    event_date: string;
    image_url: string;
};

// ── Core fetch helper ─────────────────────────────────────────────────────────

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
    const url = `${BASE_URL}${path}`;
    const resp = await fetch(url, {
        headers: { "Content-Type": "application/json" },
        ...options,
    });
    if (!resp.ok) {
        const text = await resp.text().catch(() => "");
        throw new Error(`API ${resp.status}: ${text || resp.statusText}`);
    }
    return resp.json() as Promise<T>;
}

// ── Recommendations ───────────────────────────────────────────────────────────

export async function fetchRecommendations(
    interests?: string[],
    limit = 5
): Promise<RecommendationItem[]> {
    const params = new URLSearchParams({
        user_id: USER_ID,
        limit: String(limit),
    });
    if (interests?.length) {
        params.set("interests", interests.map((i) => i.toLowerCase()).join(","));
    }
    const data = await apiFetch<{ results: RecommendationItem[] }>(
        `/recommendations?${params}`
    );
    return data.results;
}

// ── Place detail ──────────────────────────────────────────────────────────────

export async function fetchPlaceDetail(name: string): Promise<PlaceDetail> {
    return apiFetch<PlaceDetail>(`/place?name=${encodeURIComponent(name)}`);
}

// ── Search / Autocomplete ─────────────────────────────────────────────────────

export async function fetchSuggestions(q: string, limit = 5): Promise<Suggestion[]> {
    if (q.trim().length < 3) return [];
    const data = await apiFetch<{ results: Suggestion[] }>(
        `/search?q=${encodeURIComponent(q)}&limit=${limit}`
    );
    return data.results;
}

// ── Routing ───────────────────────────────────────────────────────────────────

export async function fetchRoute(
    from: Suggestion,
    to: Suggestion,
    mode = "drive"
): Promise<RouteResult> {
    const [lon1, lat1] = from.coords;
    const [lon2, lat2] = to.coords;
    return apiFetch<RouteResult>(
        `/route?lon1=${lon1}&lat1=${lat1}&lon2=${lon2}&lat2=${lat2}&mode=${mode}`
    );
}

// ── Saved items ───────────────────────────────────────────────────────────────

export async function fetchSaved(): Promise<SavedItem[]> {
    const data = await apiFetch<{ results: SavedItem[] }>(`/saved/${USER_ID}`);
    return data.results;
}

export async function toggleSaved(item: {
    item_id: string;
    item_type: ItemType;
    name: string;
    image_url?: string;
    lat?: number;
    lon?: number;
}): Promise<boolean> {
    const data = await apiFetch<{ saved: boolean }>(`/saved/${USER_ID}`, {
        method: "POST",
        body: JSON.stringify(item),
    });
    return data.saved;
}

export async function deleteSaved(itemId: string): Promise<void> {
    await apiFetch(`/saved/${USER_ID}/${encodeURIComponent(itemId)}`, {
        method: "DELETE",
    });
}

// ── User profile ──────────────────────────────────────────────────────────────

export async function fetchUser(): Promise<UserProfile> {
    return apiFetch<UserProfile>(`/user/${USER_ID}`);
}

export async function updateUser(patch: {
    name?: string;
    interests?: string[];
}): Promise<UserProfile> {
    return apiFetch<UserProfile>(`/user/${USER_ID}`, {
        method: "PUT",
        body: JSON.stringify(patch),
    });
}

// ── Events ────────────────────────────────────────────────────────────────────

export async function fetchEvents(category?: string): Promise<Event[]> {
    const params = category ? `?category=${encodeURIComponent(category)}` : "";
    const data = await apiFetch<{ results: Event[] }>(`/events${params}`);
    return data.results;
}


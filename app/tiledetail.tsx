// app/tiledetail.tsx
import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    Image,
    ActivityIndicator,
    ScrollView,
    TouchableOpacity,
    Share,
    Alert,
    Linking,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { fetchPlaceDetail, fetchSaved, toggleSaved, PlaceDetail, ItemType } from "@/lib/api";

const GENERIC_IMAGES: Record<string, string> = {
    site:    "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=800",
    food:    "https://images.unsplash.com/photo-1567337710282-00832b415979?w=800",
    artisan: "https://images.unsplash.com/photo-1609619385002-f40f1df9b7eb?w=800",
};

export default function TileDetail() {
    const { type, name, image, lat, lon } = useLocalSearchParams<{
        type: string; name: string; image?: string; lat?: string; lon?: string;
    }>();
    const router = useRouter();

    const decodedName   = name  ? decodeURIComponent(name)  : "";
    const decodedImage  = image ? decodeURIComponent(image) : "";
    const itemId        = `${type}-${decodedName}`.toLowerCase().replace(/\s+/g, "-");
    const canonicalType = ((type?.charAt(0).toUpperCase() ?? "") + (type?.slice(1) ?? "")) as ItemType;

    const [detail, setDetail]           = useState<PlaceDetail | null>(null);
    const [displayImage, setDisplayImage] = useState(decodedImage || GENERIC_IMAGES[type ?? "site"] || GENERIC_IMAGES.site);
    const [loading, setLoading]         = useState(true);
    const [isSaved, setIsSaved]         = useState(false);
    const [savingLoading, setSavingLoading] = useState(false);

    // Check saved status
    useEffect(() => {
        fetchSaved()
            .then((items) => setIsSaved(items.some((i) => i.item_id === itemId)))
            .catch(() => {});
    }, [itemId]);

    // Fetch detail from backend (Wikipedia + Unsplash)
    useEffect(() => {
        if (!decodedName) return;
        setLoading(true);
        fetchPlaceDetail(decodedName)
            .then((d) => {
                setDetail(d);
                if (d.image) setDisplayImage(d.image);
            })
            .catch(() => {
                setDetail({
                    name: decodedName,
                    extract: `${decodedName} is a notable ${type ?? "place"} in Bhubaneswar, Odisha, celebrated for its cultural significance and heritage.`,
                    wiki_url: "",
                    image: displayImage,
                });
            })
            .finally(() => setLoading(false));
    }, [decodedName]);

    const handleSave = async () => {
        setSavingLoading(true);
        try {
            const saved = await toggleSaved({
                item_id:   itemId,
                item_type: canonicalType,
                name:      decodedName,
                image_url: displayImage,
                lat:       lat ? parseFloat(lat) : undefined,
                lon:       lon ? parseFloat(lon) : undefined,
            });
            setIsSaved(saved);
        } catch {
            Alert.alert("Error", "Could not save item. Is the backend running?");
        } finally {
            setSavingLoading(false);
        }
    };

    const handleShare = async () => {
        try {
            await Share.share({
                message: `Check out ${decodedName} on HeritEdge — a cultural gem in Bhubaneswar!`,
            });
        } catch { /* ignore */ }
    };

    return (
        <SafeAreaView className="flex-1 bg-white">
            <ScrollView
                className="flex-1"
                contentContainerStyle={{ paddingBottom: 40 }}
                showsVerticalScrollIndicator={false}
            >
                {/* Hero Image */}
                <View style={{ position: "relative" }}>
                    <Image
                        source={{ uri: displayImage }}
                        style={{ width: "100%", height: 280 }}
                        resizeMode="cover"
                        onError={() => setDisplayImage(GENERIC_IMAGES[type ?? "site"] ?? GENERIC_IMAGES.site)}
                    />

                    {/* Back */}
                    <TouchableOpacity
                        onPress={() => router.back()}
                        className="absolute top-4 left-4 bg-black/40 rounded-full px-3 py-2"
                    >
                        <Text className="text-white font-semibold">← Back</Text>
                    </TouchableOpacity>

                    {/* Share + Save */}
                    <View className="absolute top-4 right-4 flex-row" style={{ gap: 8 }}>
                        <TouchableOpacity
                            onPress={handleShare}
                            className="bg-black/40 rounded-full px-3 py-2"
                        >
                            <Text className="text-white">Share</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={handleSave}
                            disabled={savingLoading}
                            className="rounded-full px-3 py-2"
                            style={{ backgroundColor: isSaved ? "#4F46E5" : "rgba(0,0,0,0.4)" }}
                        >
                            {savingLoading
                                ? <ActivityIndicator color="#fff" size="small" />
                                : <Text className="text-white">{isSaved ? "✓ Saved" : "Save"}</Text>
                            }
                        </TouchableOpacity>
                    </View>

                    {/* Type badge */}
                    {type && (
                        <View
                            className="absolute bottom-4 left-4 px-3 py-1 rounded-full"
                            style={{
                                backgroundColor:
                                    type === "site" ? "#4F46E5" :
                                        type === "food" ? "#D97706" : "#059669",
                            }}
                        >
                            <Text className="text-white text-xs font-bold uppercase">{type}</Text>
                        </View>
                    )}
                </View>

                <View className="px-5 pt-5">
                    {loading ? (
                        <ActivityIndicator size="large" color="#4F46E5" style={{ marginTop: 40 }} />
                    ) : (
                        <>
                            <Text className="text-2xl font-bold text-gray-900 mb-3">
                                {detail?.name ?? decodedName}
                            </Text>
                            <Text className="text-gray-700 text-base leading-relaxed">
                                {detail?.extract ?? "No description available."}
                            </Text>

                            {detail?.wiki_url ? (
                                <TouchableOpacity
                                    className="mt-5 bg-indigo-50 rounded-xl px-4 py-3"
                                    onPress={() => Linking.openURL(detail.wiki_url)}
                                >
                                    <Text className="text-indigo-700 font-semibold">
                                        Read more on Wikipedia →
                                    </Text>
                                </TouchableOpacity>
                            ) : null}

                            <View className="mt-6 bg-gray-50 rounded-2xl p-4">
                                <Text className="text-base font-semibold text-gray-800 mb-1">
                                    Explore More in Bhubaneswar
                                </Text>
                                <Text className="text-gray-500 text-sm">
                                    Use the Search tab to find routes, or go back Home for more recommendations.
                                </Text>
                                <TouchableOpacity
                                    className="mt-3 bg-indigo-600 rounded-xl py-3 items-center"
                                    onPress={() => router.push("/")}
                                >
                                    <Text className="text-white font-semibold">Back to Home</Text>
                                </TouchableOpacity>
                            </View>
                        </>
                    )}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

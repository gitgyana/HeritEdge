import React, {useState, useEffect, useCallback} from "react";
import {
    View,
    Text,
    Image,
    ActivityIndicator,
    ScrollView,
    TouchableOpacity,
    Share,
    Alert,
} from "react-native";
import {useLocalSearchParams, useRouter} from "expo-router";
import {SafeAreaView} from "react-native-safe-area-context";
import {toggleSaveItem, getSavedItems} from "./(tabs)/saved";

const WIKIPEDIA_API = "https://en.wikipedia.org/api/rest_v1/page/summary/";
const UNSPLASH_ACCESS_KEY = "JQeowkYC7vfsknFf0ZhHmTfjdYQbP4y_nPZcYROeKw8";

type DetailData = {
    title: string;
    extract: string;
    thumbnail?: { source: string };
    content_urls?: { desktop?: { page?: string } };
};

const GENERIC_IMAGES: Record<string, string> = {
    site: "https://images.unsplash.com/photo-1505731137084-3ec07b6cf67d?w=800",
    food: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800",
    artisan: "https://images.unsplash.com/photo-1603808033192-0825b0b1b7e2?w=800",
};

export default function TileDetail() {
    const {type, name, image} = useLocalSearchParams<{
        type: string;
        name: string;
        image?: string;
    }>();
    const router = useRouter();

    const [detail, setDetail] = useState<DetailData | null>(null);
    const [displayImage, setDisplayImage] = useState<string>(
        image ? decodeURIComponent(image) : GENERIC_IMAGES[type ?? "site"] ?? GENERIC_IMAGES.site
    );
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isSaved, setIsSaved] = useState(false);
    const [savingLoading, setSavingLoading] = useState(false);

    const decodedName = name ? decodeURIComponent(name) : "";
    const itemId = `${type}-${decodedName}`.toLowerCase().replace(/\s+/g, "-");

    useEffect(() => {
        getSavedItems().then((items) => {
            setIsSaved(items.some((i) => i.id === itemId));
        });
    }, [itemId]);

    useEffect(() => {
        const fetchDetail = async () => {
            setLoading(true);
            setError(null);
            try {
                const searchName = decodedName.replace(/\s+/g, "_");
                const resp = await fetch(`${WIKIPEDIA_API}${encodeURIComponent(searchName)}`);
                if (!resp.ok) throw new Error("Not found");
                const data: DetailData = await resp.json();
                setDetail(data);
                if (data.thumbnail?.source) {
                    setDisplayImage(data.thumbnail.source);
                } else if (!image) {
                    // fallback to Unsplash
                    const unsplashResp = await fetch(
                        `https://api.unsplash.com/search/photos?query=${encodeURIComponent(decodedName)}&per_page=1&client_id=${UNSPLASH_ACCESS_KEY}`
                    );
                    const unsplashData = await unsplashResp.json();
                    if (unsplashData.results?.[0]?.urls?.regular) {
                        setDisplayImage(unsplashData.results[0].urls.regular);
                    }
                }
            } catch {
                setDetail({
                    title: decodedName,
                    extract: `${decodedName} is a notable ${type ?? "place"} in Bhubaneswar, Odisha. Known for its cultural significance and heritage value.`,
                });
            } finally {
                setLoading(false);
            }
        };

        if (decodedName) fetchDetail();
    }, [decodedName, type]);

    const handleSave = async () => {
        setSavingLoading(true);
        try {
            const saved = await toggleSaveItem({
                id: itemId,
                type: (type?.charAt(0).toUpperCase() + type!.slice(1)) as "Site" | "Food" | "Artisan",
                name: decodedName,
                image: displayImage,
            });
            setIsSaved(saved);
        } catch {
            Alert.alert("Error", "Could not save item");
        } finally {
            setSavingLoading(false);
        }
    };

    const handleShare = async () => {
        try {
            await Share.share({
                message: `Check out ${decodedName} on HeritEdge — a cultural gem in Bhubaneswar!`,
            });
        } catch { /* ignore */
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-white">
            <ScrollView
                className="flex-1"
                contentContainerStyle={{paddingBottom: 40}}
                showsVerticalScrollIndicator={false}
            >
                {/* Hero Image */}
                <View className="relative">
                    <Image
                        source={{uri: displayImage}}
                        style={{width: "100%", height: 280}}
                        resizeMode="cover"
                        onError={() => setDisplayImage(GENERIC_IMAGES[type ?? "site"] ?? GENERIC_IMAGES.site)}
                    />
                    {/* Back button */}
                    <TouchableOpacity
                        onPress={() => router.back()}
                        className="absolute top-4 left-4 bg-black/40 rounded-full px-3 py-2"
                    >
                        <Text className="text-white font-semibold">← Back</Text>
                    </TouchableOpacity>

                    {/* Save + Share buttons */}
                    <View className="absolute top-4 right-4 flex-row gap-2">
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
                            style={{backgroundColor: isSaved ? "#4F46E5" : "rgba(0,0,0,0.4)"}}
                        >
                            <Text className="text-white">{isSaved ? "✓ Saved" : "Save"}</Text>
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
                        <ActivityIndicator size="large" color="#4F46E5" className="mt-10"/>
                    ) : (
                        <>
                            <Text className="text-2xl font-bold text-gray-900 mb-3">
                                {detail?.title ?? decodedName}
                            </Text>
                            <Text className="text-gray-700 text-base leading-relaxed">
                                {detail?.extract ?? "No description available."}
                            </Text>

                            {detail?.content_urls?.desktop?.page && (
                                <TouchableOpacity
                                    className="mt-5 bg-indigo-50 rounded-xl px-4 py-3 flex-row items-center"
                                    onPress={() => {
                                        const url = detail.content_urls?.desktop?.page;
                                        if (url) {
                                            import("react-native").then(({Linking}) => Linking.openURL(url));
                                        }
                                    }}
                                >
                                    <Text className="text-indigo-700 font-semibold">
                                        Read more on Wikipedia →
                                    </Text>
                                </TouchableOpacity>
                            )}

                            {/* Nearby suggestion */}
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

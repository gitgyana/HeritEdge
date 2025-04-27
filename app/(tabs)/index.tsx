// root/app/(tabs)/index.tsx

import { useEffect, useState } from "react";
import { View, Text, ScrollView, Image, TouchableOpacity, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { images } from "@/constants/images";
import { icons } from "@/constants/icons";
import SearchBar from "@/components/SearchBar";

const GEOAPIFY_API_KEY = "630d3a69bbaa4c1ba372ceb6eb7a2ecb";
const UNSPLASH_ACCESS_KEY = "JQeowkYC7vfsknFf0ZhHmTfjdYQbP4y_nPZcYROeKw8";

type RecommendationItem = {
    type: "Site" | "Food" | "Artisan";
    name: string;
    image: string;
};

const genericImages = {
    Site: "https://images.unsplash.com/photo-1505731137084-3ec07b6cf67d",
    Food: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c",
    Artisan: "https://images.unsplash.com/photo-1603808033192-0825b0b1b7e2",
};

export default function Index() {
    const router = useRouter();
    const [recommendations, setRecommendations] = useState<RecommendationItem[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [tourismUri, setTourismUri] = useState<string>(genericImages.Site);

    useEffect(() => {
        (async () => {
            try {
                const resp = await fetch(
                    `https://api.unsplash.com/search/photos?query=Odisha+Tourism&per_page=1&client_id=${UNSPLASH_ACCESS_KEY}`
                );
                const data = await resp.json();
                if (data.results && data.results.length > 0) {
                    setTourismUri(data.results[0].urls.small);
                }
            } catch (err) {
                console.warn("Could not fetch Odisha Tourism image, using generic.", err);
            }
        })();
    }, []);

    const fetchImageUrl = async (
        query: string,
        type: "Site" | "Food" | "Artisan"
    ): Promise<string> => {
        try {
            const response = await fetch(
                `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&per_page=1&client_id=${UNSPLASH_ACCESS_KEY}`
            );
            const data = await response.json();
            if (data.results && data.results.length > 0) {
                return data.results[0].urls.small;
            }
        } catch {
            /* ignore */
        }
        return genericImages[type];
    };

    const FallbackImage = ({ initialUri, type }: { initialUri: string; type: "Site" | "Food" | "Artisan" }) => {
        const [uri, setUri] = useState(initialUri);

        return (
            <Image
                source={{ uri }}
                className="w-full h-40 rounded-xl mb-2"
                resizeMode="cover"
                onError={() => {
                    if (uri !== tourismUri) setUri(tourismUri);
                }}
            />
        );
    };

    useEffect(() => {
        const fetchRecommendations = async () => {
            try {
                setLoading(true);
                setError(null);

                const siteRes = await fetch(
                    `https://api.geoapify.com/v2/places?categories=tourism.sights&filter=circle:85.8338,20.2961,50000&limit=5&apiKey=${GEOAPIFY_API_KEY}`
                );
                const { features: siteFeatures } = await siteRes.json();
                const sitePromises = siteFeatures.map(async (place: any) => ({
                    type: "Site" as const,
                    name: place.properties.name || "Unnamed Site",
                    image: await fetchImageUrl(place.properties.name || "Tourist Site", "Site"),
                }));

                const foodRes = await fetch(
                    `https://api.geoapify.com/v2/places?categories=catering.restaurant&filter=circle:85.8338,20.2961,5000&limit=5&apiKey=${GEOAPIFY_API_KEY}`
                );
                const { features: foodFeatures } = await foodRes.json();
                const foodPromises = foodFeatures.map(async (place: any) => ({
                    type: "Food" as const,
                    name: place.properties.name || "Unnamed Restaurant",
                    image: await fetchImageUrl(place.properties.name || "Restaurant", "Food"),
                }));

                const artisans: RecommendationItem[] = [
                    {
                        type: "Artisan",
                        name: "Pattachitra Artists",
                        image: await fetchImageUrl("Pattachitra Art", "Artisan"),
                    },
                    {
                        type: "Artisan",
                        name: "Silver Filigree Craftsmen",
                        image: await fetchImageUrl("Silver Filigree Crafts", "Artisan"),
                    },
                ];

                const sites = await Promise.all(sitePromises);
                const foods = await Promise.all(foodPromises);
                setRecommendations([...sites, ...foods, ...artisans]);
            } catch (err) {
                console.error(err);
                setError("Failed to fetch recommendations.");
            } finally {
                setLoading(false);
            }
        };

        fetchRecommendations();
    }, []);

    return (
        <View className="flex-1 bg-accent">
            <Image source={images.bg} className="absolute w-full h-full z-0" resizeMode="cover" />

            <ScrollView
                className="flex-1 px-5"
                contentContainerStyle={{ minHeight: "100%", paddingBottom: 20 }}
                showsVerticalScrollIndicator={false}
            >
                <Image source={icons.logo} className="w-12 h-12 mt-20 mb-5 mx-auto" />

                <View className="px-5">
                    <SearchBar onPress={() => router.push("/search")} placeholder="Search" />
                </View>

                <View className="mt-10 bg-white p-5 rounded-2xl shadow-md">
                    <Text className="text-lg font-semirbold mb-4 text-primary">Recommended for You</Text>

                    {loading ? (
                        <ActivityIndicator size="large" color="#0000ff" />
                    ) : error ? (
                        <Text className="text-center text-red-500">{error}</Text>
                    ) : recommendations.length > 0 ? (
                        recommendations.map((item, idx) => (
                            <TouchableOpacity
                                key={idx}
                                className="mb-5 p-3 bg-gray-100 rounded-xl"
                                onPress={() =>
                                    router.push(
                                        `/tiledetail?type=${item.type.toLowerCase()}&name=${encodeURIComponent(item.name)}`
                                    )
                                }
                            >
                                <FallbackImage initialUri={item.image} type={item.type} />
                                <Text className="text-base font-semibold text-gray-800">
                                    {item.type}: {item.name}
                                </Text>
                            </TouchableOpacity>
                        ))
                    ) : (
                        <Text className="text-center text-gray-400">No recommendations available</Text>
                    )}
                </View>
            </ScrollView>
        </View>
    );
}

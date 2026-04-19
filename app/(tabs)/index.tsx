import {useEffect, useState} from "react";
import {View, Text, ScrollView, Image, ActivityIndicator} from "react-native";
import {useRouter} from "expo-router";
import {images} from "@/constants/images";
import {icons} from "@/constants/icons";
import SearchBar from "@/components/SearchBar";
import TileCard from "@/components/TileCard";

const GEOAPIFY_API_KEY = "630d3a69bbaa4c1ba372ceb6eb7a2ecb";
const UNSPLASH_ACCESS_KEY = "JQeowkYC7vfsknFf0ZhHmTfjdYQbP4y_nPZcYROeKw8";

type RecommendationItem = {
    id: string;
    type: "Site" | "Food" | "Artisan";
    name: string;
    image: string;
};

const GENERIC_IMAGES = {
    Site: "https://images.unsplash.com/photo-1505731137084-3ec07b6cf67d?w=400",
    Food: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400",
    Artisan: "https://images.unsplash.com/photo-1603808033192-0825b0b1b7e2?w=400",
};

const fetchImageUrl = async (query: string, type: "Site" | "Food" | "Artisan"): Promise<string> => {
    try {
        const response = await fetch(
            `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&per_page=1&client_id=${UNSPLASH_ACCESS_KEY}`
        );
        const data = await response.json();
        if (data.results?.[0]?.urls?.small) return data.results[0].urls.small;
    } catch { /* ignore */
    }
    return GENERIC_IMAGES[type];
};

export default function Index() {
    const router = useRouter();
    const [recommendations, setRecommendations] = useState<RecommendationItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchRecommendations = async () => {
            try {
                setLoading(true);
                setError(null);

                const siteRes = await fetch(
                    `https://api.geoapify.com/v2/places?categories=tourism.sights&filter=circle:85.8338,20.2961,50000&limit=5&apiKey=${GEOAPIFY_API_KEY}`
                );
                const {features: siteFeatures} = await siteRes.json();
                const sitePromises: Promise<RecommendationItem>[] = siteFeatures.map(async (place: any) => ({
                    id: `site-${place.properties.place_id ?? place.properties.name}`,
                    type: "Site" as const,
                    name: place.properties.name || "Unnamed Site",
                    image: await fetchImageUrl(place.properties.name || "Odisha Heritage", "Site"),
                }));

                const foodRes = await fetch(
                    `https://api.geoapify.com/v2/places?categories=catering.restaurant&filter=circle:85.8338,20.2961,5000&limit=5&apiKey=${GEOAPIFY_API_KEY}`
                );
                const {features: foodFeatures} = await foodRes.json();
                const foodPromises: Promise<RecommendationItem>[] = foodFeatures.map(async (place: any) => ({
                    id: `food-${place.properties.place_id ?? place.properties.name}`,
                    type: "Food" as const,
                    name: place.properties.name || "Unnamed Restaurant",
                    image: await fetchImageUrl(place.properties.name || "Odia Cuisine", "Food"),
                }));

                const artisanItems: Promise<RecommendationItem>[] = [
                    {n: "Pattachitra Artists", q: "Pattachitra Art Odisha"},
                    {n: "Silver Filigree Craftsmen", q: "Silver Filigree Crafts Odisha"},
                    {n: "Applique Work Artisans", q: "Applique Work Pipli Odisha"},
                ].map(async ({n, q}) => ({
                    id: `artisan-${n.toLowerCase().replace(/\s+/g, "-")}`,
                    type: "Artisan" as const,
                    name: n,
                    image: await fetchImageUrl(q, "Artisan"),
                }));

                const sites = await Promise.all(sitePromises);
                const foods = await Promise.all(foodPromises);
                const artisans = await Promise.all(artisanItems);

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
            <Image source={images.bg} className="absolute w-full h-full z-0" resizeMode="cover"/>

            <ScrollView
                className="flex-1 px-5"
                contentContainerStyle={{minHeight: "100%", paddingBottom: 100}}
                showsVerticalScrollIndicator={false}
            >
                <Image source={icons.logo} className="w-12 h-12 mt-20 mb-5 mx-auto"/>

                <View className="px-5">
                    <SearchBar onPress={() => router.push("/search")} placeholder="Search places in Bhubaneswar"/>
                </View>

                {/* Welcome banner */}
                <View className="mt-6 bg-indigo-600 rounded-2xl p-5">
                    <Text className="text-white text-xl font-bold mb-1">Namaste! 🙏</Text>
                    <Text className="text-indigo-100 text-sm">
                        Discover the heritage, food & art of Bhubaneswar
                    </Text>
                </View>

                <View className="mt-5 bg-white p-5 rounded-2xl shadow-md">
                    <Text className="text-lg font-semibold mb-4 text-primary">Recommended for You</Text>

                    {loading ? (
                        <ActivityIndicator size="large" color="#4F46E5"/>
                    ) : error ? (
                        <Text className="text-center text-red-500">{error}</Text>
                    ) : recommendations.length > 0 ? (
                        recommendations.map((item) => (
                            <TileCard
                                key={item.id}
                                type={item.type}
                                name={item.name}
                                image={item.image}
                                fallbackImage={GENERIC_IMAGES[item.type]}
                                onPress={() =>
                                    router.push(
                                        `/tiledetail?type=${item.type.toLowerCase()}&name=${encodeURIComponent(item.name)}&image=${encodeURIComponent(item.image)}`
                                    )
                                }
                            />
                        ))
                    ) : (
                        <Text className="text-center text-gray-400">No recommendations available</Text>
                    )}
                </View>
            </ScrollView>
        </View>
    );
}

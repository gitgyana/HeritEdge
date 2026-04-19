import { useEffect, useState } from "react";
import {
    View,
    Text,
    ScrollView,
    Image,
    ActivityIndicator,
    TouchableOpacity,
    RefreshControl,
} from "react-native";
import { useRouter } from "expo-router";
import { images } from "@/constants/images";
import { icons } from "@/constants/icons";
import SearchBar from "@/components/SearchBar";
import TileCard from "@/components/TileCard";
import { fetchRecommendations, fetchUser, RecommendationItem } from "@/lib/api";

const GENERIC_IMAGES = {
    Site:    "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=600",
    Food:    "https://images.unsplash.com/photo-1567337710282-00832b415979?w=600",
    Artisan: "https://images.unsplash.com/photo-1609619385002-f40f1df9b7eb?w=600",
};

export default function Index() {
    const router = useRouter();
    const [recommendations, setRecommendations] = useState<RecommendationItem[]>([]);
    const [loading, setLoading]     = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError]         = useState<string | null>(null);
    const [userName, setUserName]   = useState("Explorer");

    const load = async (isRefresh = false) => {
        try {
            isRefresh ? setRefreshing(true) : setLoading(true);
            setError(null);

            // Load user preferences from backend
            const user = await fetchUser().catch(() => null);
            if (user) setUserName(user.name);

            // Fetch personalised recommendations
            const items = await fetchRecommendations(user?.interests, 5);
            setRecommendations(items);
        } catch (err: any) {
            console.error(err);
            setError("Could not load recommendations. Is the backend running?");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => { load(); }, []);

    return (
        <View className="flex-1 bg-primary">
            <Image source={images.bg} className="absolute w-full h-full z-0" resizeMode="cover" />

            <ScrollView
                className="flex-1 px-5"
                contentContainerStyle={{ minHeight: "100%", paddingBottom: 10 }}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor="#AB8BFF" />
                }
            >
                <Image source={icons.logo} className="w-12 h-12 mt-20 mb-5 mx-auto" />

                <View className="px-5">
                    <SearchBar
                        onPress={() => router.push("/search")}
                        placeholder="Search places in Bhubaneswar"
                    />
                </View>

                <View className="mt-5 bg-white p-5 rounded-2xl shadow-md">
                    <Text className="text-lg font-semibold mb-4 text-secondary">Recommended for You</Text>

                    {loading ? (
                        <ActivityIndicator size="large" color="#AB8BFF" />
                    ) : error ? (
                        <View className="items-center py-4">
                            <Text className="text-center text-red-500 mb-3">{error}</Text>
                            <TouchableOpacity
                                onPress={() => load()}
                                className="bg-secondary px-5 py-2 rounded-full"
                            >
                                <Text className="text-white font-semibold">Retry</Text>
                            </TouchableOpacity>
                        </View>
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
                                        `/tiledetail?type=${item.type.toLowerCase()}&name=${encodeURIComponent(item.name)}&image=${encodeURIComponent(item.image)}&lat=${item.lat ?? ""}&lon=${item.lon ?? ""}`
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

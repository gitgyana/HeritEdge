// app/(tabs)/saved.tsx
import React, { useState, useCallback } from "react";
import {
    View,
    Text,
    FlatList,
    Image,
    TouchableOpacity,
    Alert,
    ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";
import { images } from "@/constants/images";
import { fetchSaved, deleteSaved, SavedItem } from "@/lib/api";

const TYPE_COLORS: Record<string, string> = {
    Site:    "#4F46E5",
    Food:    "#D97706",
    Artisan: "#059669",
};

const Saved = () => {
    const [savedItems, setSavedItems] = useState<SavedItem[]>([]);
    const [loading, setLoading]       = useState(true);
    const router = useRouter();

    useFocusEffect(
        useCallback(() => {
            let active = true;
            setLoading(true);
            fetchSaved()
                .then((items) => { if (active) setSavedItems(items); })
                .catch(console.error)
                .finally(() => { if (active) setLoading(false); });
            return () => { active = false; };
        }, [])
    );

    const removeItem = (item: SavedItem) => {
        Alert.alert("Remove", `Remove "${item.name}" from saved?`, [
            { text: "Cancel", style: "cancel" },
            {
                text: "Remove",
                style: "destructive",
                onPress: async () => {
                    // Optimistic update
                    setSavedItems((prev) => prev.filter((i) => i.item_id !== item.item_id));
                    try {
                        await deleteSaved(item.item_id);
                    } catch (err) {
                        console.error(err);
                        // Restore if failed
                        setSavedItems((prev) => [item, ...prev]);
                        Alert.alert("Error", "Could not remove item. Try again.");
                    }
                },
            },
        ]);
    };

    return (
        <SafeAreaView className="flex-1 bg-primary">
            <Image source={images.bg} className="absolute w-full h-full" resizeMode="cover" />
            <View className="flex-1 px-5">
                <Text className="text-white text-2xl font-bold mt-10 mb-5">Saved Places</Text>

                {loading ? (
                    <ActivityIndicator size="large" color="#AB8BFF" className="mt-20" />
                ) : savedItems.length === 0 ? (
                    <View className="flex-1 items-center justify-center">
                        <Text className="text-light-200 text-base text-center">
                            Nothing saved yet.{"\n"}Explore and tap Save on any place!
                        </Text>
                    </View>
                ) : (
                    <FlatList
                        data={savedItems}
                        keyExtractor={(item) => String(item.id)}
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{ paddingBottom: 100 }}
                        renderItem={({ item }) => (
                            <TouchableOpacity
                                className="mb-4 bg-white rounded-2xl overflow-hidden shadow"
                                activeOpacity={0.85}
                                onPress={() =>
                                    router.push(
                                        `/tiledetail?type=${item.item_type.toLowerCase()}&name=${encodeURIComponent(item.name)}&image=${encodeURIComponent(item.image_url ?? "")}`
                                    )
                                }
                            >
                                <Image
                                    source={{ uri: item.image_url ?? "" }}
                                    className="w-full h-40"
                                    resizeMode="cover"
                                />
                                <View className="p-3 flex-row items-center justify-between">
                                    <Text
                                        className="text-base font-semibold text-gray-800 flex-1 mr-2"
                                        numberOfLines={1}
                                    >
                                        {item.name}
                                    </Text>
                                    <View className="flex-row items-center" style={{ gap: 12 }}>
                                        <View
                                            style={{ backgroundColor: TYPE_COLORS[item.item_type] ?? "#6B7280" }}
                                            className="px-2 py-1 rounded-full"
                                        >
                                            <Text className="text-white text-xs font-semibold">
                                                {item.item_type}
                                            </Text>
                                        </View>
                                        <TouchableOpacity onPress={() => removeItem(item)}>
                                            <Text className="text-red-500 text-sm font-semibold">✕</Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            </TouchableOpacity>
                        )}
                    />
                )}
            </View>
        </SafeAreaView>
    );
};

export default Saved;

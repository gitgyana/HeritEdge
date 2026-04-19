import React, {useState, useCallback} from "react";
import {
    View,
    Text,
    FlatList,
    Image,
    TouchableOpacity,
    Alert,
} from "react-native";
import {SafeAreaView} from "react-native-safe-area-context";
import {useFocusEffect, useRouter} from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {images} from "@/constants/images";

export type SavedItem = {
    id: string;
    type: "Site" | "Food" | "Artisan";
    name: string;
    image: string;
    savedAt: number;
};

const SAVED_KEY = "heritedge_saved_items";

export async function getSavedItems(): Promise<SavedItem[]> {
    try {
        const raw = await AsyncStorage.getItem(SAVED_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

export async function toggleSaveItem(item: Omit<SavedItem, "savedAt">): Promise<boolean> {
    const items = await getSavedItems();
    const exists = items.find((i) => i.id === item.id);
    if (exists) {
        const updated = items.filter((i) => i.id !== item.id);
        await AsyncStorage.setItem(SAVED_KEY, JSON.stringify(updated));
        return false;
    } else {
        const updated = [...items, {...item, savedAt: Date.now()}];
        await AsyncStorage.setItem(SAVED_KEY, JSON.stringify(updated));
        return true;
    }
}

const TYPE_COLORS: Record<string, string> = {
    Site: "#4F46E5",
    Food: "#D97706",
    Artisan: "#059669",
};

const Saved = () => {
    const [savedItems, setSavedItems] = useState<SavedItem[]>([]);
    const router = useRouter();

    useFocusEffect(
        useCallback(() => {
            getSavedItems().then(setSavedItems);
        }, [])
    );

    const removeItem = (id: string) => {
        Alert.alert("Remove", "Remove this from saved?", [
            {text: "Cancel", style: "cancel"},
            {
                text: "Remove",
                style: "destructive",
                onPress: async () => {
                    const items = await getSavedItems();
                    const updated = items.filter((i) => i.id !== id);
                    await AsyncStorage.setItem("heritedge_saved_items", JSON.stringify(updated));
                    setSavedItems(updated);
                },
            },
        ]);
    };

    return (
        <SafeAreaView className="flex-1 bg-accent">
            <Image source={images.bg} className="absolute w-full h-full" resizeMode="cover"/>
            <View className="flex-1 px-5">
                <Text className="text-white text-2xl font-bold mt-10 mb-5">Saved Places</Text>

                {savedItems.length === 0 ? (
                    <View className="flex-1 items-center justify-center">
                        <Text className="text-secondary text-base text-center">
                            Nothing saved yet.{"\n"}Explore and tap the bookmark icon on any place!
                        </Text>
                    </View>
                ) : (
                    <FlatList
                        data={savedItems.sort((a, b) => b.savedAt - a.savedAt)}
                        keyExtractor={(item) => item.id}
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{paddingBottom: 100}}
                        renderItem={({item}) => (
                            <TouchableOpacity
                                className="mb-4 bg-white rounded-2xl overflow-hidden shadow"
                                activeOpacity={0.85}
                                onPress={() =>
                                    router.push(
                                        `/tiledetail?type=${item.type.toLowerCase()}&name=${encodeURIComponent(item.name)}&image=${encodeURIComponent(item.image)}`
                                    )
                                }
                            >
                                <Image
                                    source={{uri: item.image}}
                                    className="w-full h-40"
                                    resizeMode="cover"
                                />
                                <View className="p-3 flex-row items-center justify-between">
                                    <Text className="text-base font-semibold text-gray-800 flex-1 mr-2"
                                          numberOfLines={1}>
                                        {item.name}
                                    </Text>
                                    <View className="flex-row items-center gap-3">
                                        <View
                                            style={{backgroundColor: TYPE_COLORS[item.type] ?? "#6B7280"}}
                                            className="px-2 py-1 rounded-full"
                                        >
                                            <Text className="text-white text-xs font-semibold">{item.type}</Text>
                                        </View>
                                        <TouchableOpacity onPress={() => removeItem(item.id)}>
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

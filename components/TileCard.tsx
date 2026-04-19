import React, { useState } from "react";
import { View, Text, Image, TouchableOpacity } from "react-native";

interface TileCardProps {
    type: "Site" | "Food" | "Artisan";
    name: string;
    image: string;
    fallbackImage: string;
    onPress: () => void;
}

const TYPE_COLORS: Record<string, string> = {
    Site: "#4F46E5",
    Food: "#D97706",
    Artisan: "#059669",
};

const TileCard = ({ type, name, image, fallbackImage, onPress }: TileCardProps) => {
    const [uri, setUri] = useState(image);

    return (
        <TouchableOpacity
            className="mb-4 rounded-2xl overflow-hidden bg-white shadow"
            activeOpacity={0.85}
            onPress={onPress}
        >
            <Image
                source={{ uri }}
                className="w-full h-44"
                resizeMode="cover"
                onError={() => { if (uri !== fallbackImage) setUri(fallbackImage); }}
            />
            <View className="p-3 flex-row items-center justify-between">
                <Text className="text-base font-semibold text-gray-800 flex-1 mr-2" numberOfLines={1}>
                    {name}
                </Text>
                <View
                    style={{ backgroundColor: TYPE_COLORS[type] ?? "#6B7280" }}
                    className="px-2 py-1 rounded-full"
                >
                    <Text className="text-white text-xs font-semibold">{type}</Text>
                </View>
            </View>
        </TouchableOpacity>
    );
};

export default TileCard;

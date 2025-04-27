// root/app/tiledetail.tsx

import React, { useState, useEffect } from "react";
import { View, Text, Image, ActivityIndicator, ScrollView, Linking } from "react-native";
import { useLocalSearchParams } from "expo-router";

const OPENTRIPMAP_API_KEY = "5ae2e3f221c38a28845f05b652498f29198d3ae1119721be9295f8e7";

type TileDetailsData = {
    name?: string;
    preview?: { source: string };
    wikipedia_extracts?: { text: string };
    wikipedia?: string;
};

export default function TileDetails() {
    const { xid, name } = useLocalSearchParams<{ xid: string; name: string }>();

    const [tileDetails, setTileDetails] = useState<TileDetailsData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchTileDetails = async (xid: string) => {
        setLoading(true);
        setError(null);
        try {
            const detailsResp = await fetch(
                `https://api.opentripmap.com/0.1/en/places/xid/${xid}?apikey=${OPENTRIPMAP_API_KEY}`
            );
            if (!detailsResp.ok) throw new Error("Failed to fetch details");
            const detailsData = await detailsResp.json();
            setTileDetails(detailsData as TileDetailsData);
        } catch (err: any) {
            console.error(err);
            setError(err.message || "Failed to fetch place details");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (xid) fetchTileDetails(xid);
    }, [xid]);

    if (!xid) {
        return (
            <View className="flex-1 justify-center items-center bg-white">
                <Text className="text-red-500">Missing "xid" parameter</Text>
            </View>
        );
    }

    return (
        <ScrollView className="flex-1 bg-white p-5">
            {loading ? (
                <ActivityIndicator size="large" color="#0000ff" />
            ) : error ? (
                <Text className="text-red-500 text-center">{error}</Text>
            ) : tileDetails ? (
                <>
                    <Image
                        source={{ uri: tileDetails.preview?.source || "https://via.placeholder.com/400x300?text=No+Image" }}
                        className="w-full h-60 rounded-xl"
                        resizeMode="cover"
                    />
                    <Text className="text-xl font-bold mt-3">{tileDetails.name || name}</Text>
                    <Text className="mt-2 text-gray-700">
                        {tileDetails.wikipedia_extracts?.text || "No description available."}
                    </Text>
                    {tileDetails.wikipedia && (
                        <Text
                            className="mt-3 text-blue-600 underline"
                            onPress={() => Linking.openURL(tileDetails.wikipedia)}
                        >
                            Read More
                        </Text>
                    )}
                </>
            ) : null}
        </ScrollView>
    );
}

// app/(tabs)/profile.tsx
import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    ScrollView,
    Image,
    TouchableOpacity,
    TextInput,
    Alert,
    ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { images } from "@/constants/images";
import { fetchUser, updateUser, fetchSaved, UserProfile } from "@/lib/api";

const INTERESTS = ["History", "Food", "Art", "Religion", "Nature", "Crafts", "Architecture"];

const Profile = () => {
    const [user, setUser]                   = useState<UserProfile | null>(null);
    const [editingName, setEditingName]     = useState(false);
    const [tempName, setTempName]           = useState("");
    const [savedCount, setSavedCount]       = useState(0);
    const [loading, setLoading]             = useState(true);
    const [saving, setSaving]               = useState(false);

    const loadProfile = useCallback(async () => {
        try {
            const [userData, savedItems] = await Promise.all([fetchUser(), fetchSaved()]);
            setUser(userData);
            setTempName(userData.name);
            setSavedCount(savedItems.length);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, []);

    useFocusEffect(useCallback(() => { loadProfile(); }, [loadProfile]));

    const toggleInterest = async (interest: string) => {
        if (!user) return;
        const current = user.interests ?? [];
        const updated = current.includes(interest)
            ? current.filter((i) => i !== interest)
            : [...current, interest];

        // Optimistic
        setUser({ ...user, interests: updated });
        try {
            const fresh = await updateUser({ interests: updated });
            setUser(fresh);
        } catch {
            setUser({ ...user, interests: current }); // rollback
            Alert.alert("Error", "Could not update interests");
        }
    };

    const saveName = async () => {
        if (!user || tempName.trim().length === 0) {
            Alert.alert("Name cannot be empty");
            return;
        }
        setSaving(true);
        try {
            const fresh = await updateUser({ name: tempName.trim() });
            setUser(fresh);
            setEditingName(false);
        } catch {
            Alert.alert("Error", "Could not update name");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <SafeAreaView className="flex-1 bg-primary items-center justify-center">
                <Image source={images.bg} className="absolute w-full h-full" resizeMode="cover" />
                <ActivityIndicator size="large" color="#AB8BFF" />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView className="flex-1 bg-primary">
            <Image source={images.bg} className="absolute w-full h-full" resizeMode="cover" />
            <ScrollView
                className="flex-1 px-5"
                contentContainerStyle={{ paddingBottom: 100 }}
                showsVerticalScrollIndicator={false}
            >
                {/* Avatar */}
                <View className="items-center mt-10 mb-6">
                    <View
                        style={{ backgroundColor: "#4F46E5" }}
                        className="w-24 h-24 rounded-full items-center justify-center mb-3"
                    >
                        <Text className="text-white text-4xl font-bold">
                            {(user?.name ?? "E").charAt(0).toUpperCase()}
                        </Text>
                    </View>

                    {editingName ? (
                        <View className="flex-row items-center mt-1" style={{ gap: 8 }}>
                            <TextInput
                                value={tempName}
                                onChangeText={setTempName}
                                className="bg-white text-primary rounded-xl px-3 py-2 text-base w-44 text-center"
                                autoFocus
                                maxLength={30}
                            />
                            <TouchableOpacity
                                onPress={saveName}
                                disabled={saving}
                                className="bg-indigo-600 px-4 py-2 rounded-xl"
                            >
                                {saving
                                    ? <ActivityIndicator color="#fff" size="small" />
                                    : <Text className="text-white font-semibold">Save</Text>
                                }
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <TouchableOpacity onPress={() => { setTempName(user?.name ?? ""); setEditingName(true); }}>
                            <Text className="text-white text-xl font-bold text-center">{user?.name}</Text>
                            <Text className="text-light-200 text-sm text-center mt-1">Tap to edit name</Text>
                        </TouchableOpacity>
                    )}
                </View>

                {/* Interests */}
                <View className="bg-white rounded-2xl p-5 shadow mb-5">
                    <Text className="text-lg font-semibold text-secondary mb-3">Your Interests</Text>
                    <Text className="text-gray-500 text-sm mb-4">
                        Recommendations update based on your selections.
                    </Text>
                    <View className="flex-row flex-wrap" style={{ gap: 8 }}>
                        {INTERESTS.map((interest) => {
                            const active = user?.interests?.includes(interest) ?? false;
                            return (
                                <TouchableOpacity
                                    key={interest}
                                    onPress={() => toggleInterest(interest)}
                                    style={{
                                        backgroundColor: active ? "#4F46E5" : "#F3F4F6",
                                        borderRadius: 999,
                                        paddingHorizontal: 14,
                                        paddingVertical: 8,
                                    }}
                                >
                                    <Text style={{ color: active ? "#fff" : "#374151", fontWeight: "600", fontSize: 13 }}>
                                        {interest}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </View>

                {/* Stats */}
                <View className="bg-white rounded-2xl p-5 shadow mb-5">
                    <Text className="text-lg font-semibold text-secondary mb-4">Activity</Text>
                    <View className="flex-row justify-around">
                        {[
                            { label: "Places Saved", value: String(savedCount) },
                            { label: "Interests",    value: String(user?.interests?.length ?? 0) },
                        ].map((stat) => (
                            <View key={stat.label} className="items-center">
                                <Text className="text-2xl font-bold text-indigo-600">{stat.value}</Text>
                                <Text className="text-gray-500 text-xs mt-1">{stat.label}</Text>
                            </View>
                        ))}
                    </View>
                </View>

                {/* About */}
                <View className="bg-white rounded-2xl p-5 shadow">
                    <Text className="text-lg font-semibold text-secondary mb-2">About HeritEdge</Text>
                    <Text className="text-gray-600 text-sm leading-relaxed">
                        HeritEdge helps you explore Bhubaneswar's rich culture — heritage sites, local food,
                        artisans, and hidden gems — all personalised to your interests.
                    </Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

export default Profile;

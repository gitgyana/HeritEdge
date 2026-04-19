import React, {useState} from "react";
import {
    View,
    Text,
    ScrollView,
    Image,
    TouchableOpacity,
    TextInput,
    Alert,
} from "react-native";
import {SafeAreaView} from "react-native-safe-area-context";
import {images} from "@/constants/images";

const INTERESTS = ["History", "Food", "Art", "Religion", "Nature", "Crafts", "Architecture"];

const Profile = () => {
    const [name, setName] = useState("Explorer");
    const [editingName, setEditingName] = useState(false);
    const [tempName, setTempName] = useState("Explorer");
    const [selectedInterests, setSelectedInterests] = useState<string[]>(["History", "Food"]);

    const toggleInterest = (interest: string) => {
        setSelectedInterests((prev) =>
            prev.includes(interest)
                ? prev.filter((i) => i !== interest)
                : [...prev, interest]
        );
    };

    const saveName = () => {
        if (tempName.trim().length === 0) {
            Alert.alert("Name cannot be empty");
            return;
        }
        setName(tempName.trim());
        setEditingName(false);
    };

    return (
        <SafeAreaView className="flex-1 bg-accent">
            <Image source={images.bg} className="absolute w-full h-full" resizeMode="cover"/>
            <ScrollView
                className="flex-1 px-5"
                contentContainerStyle={{paddingBottom: 100}}
                showsVerticalScrollIndicator={false}
            >
                {/* Avatar */}
                <View className="items-center mt-10 mb-6">
                    <View
                        style={{backgroundColor: "#4F46E5"}}
                        className="w-24 h-24 rounded-full items-center justify-center mb-3"
                    >
                        <Text className="text-white text-4xl font-bold">
                            {name.charAt(0).toUpperCase()}
                        </Text>
                    </View>

                    {editingName ? (
                        <View className="flex-row items-center gap-2 mt-1">
                            <TextInput
                                value={tempName}
                                onChangeText={setTempName}
                                className="bg-white text-primary rounded-xl px-3 py-2 text-base w-44 text-center"
                                autoFocus
                                maxLength={30}
                            />
                            <TouchableOpacity
                                onPress={saveName}
                                className="bg-indigo-600 px-4 py-2 rounded-xl"
                            >
                                <Text className="text-white font-semibold">Save</Text>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <TouchableOpacity onPress={() => {
                            setTempName(name);
                            setEditingName(true);
                        }}>
                            <Text className="text-white text-xl font-bold">{name}</Text>
                            <Text className="text-secondary text-sm text-center mt-1">Tap to edit name</Text>
                        </TouchableOpacity>
                    )}
                </View>

                {/* Interests */}
                <View className="bg-white rounded-2xl p-5 shadow mb-5">
                    <Text className="text-lg font-semibold text-primary mb-3">Your Interests</Text>
                    <Text className="text-gray-500 text-sm mb-4">
                        Select what you care about — recommendations update accordingly.
                    </Text>
                    <View className="flex-row flex-wrap gap-2">
                        {INTERESTS.map((interest) => {
                            const active = selectedInterests.includes(interest);
                            return (
                                <TouchableOpacity
                                    key={interest}
                                    onPress={() => toggleInterest(interest)}
                                    style={{
                                        backgroundColor: active ? "#4F46E5" : "#F3F4F6",
                                        borderRadius: 999,
                                        paddingHorizontal: 14,
                                        paddingVertical: 8,
                                        marginBottom: 4,
                                    }}
                                >
                                    <Text
                                        style={{
                                            color: active ? "#fff" : "#374151",
                                            fontWeight: "600",
                                            fontSize: 13,
                                        }}
                                    >
                                        {interest}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </View>

                {/* Stats */}
                <View className="bg-white rounded-2xl p-5 shadow mb-5">
                    <Text className="text-lg font-semibold text-primary mb-4">Activity</Text>
                    <View className="flex-row justify-around">
                        {[
                            {label: "Places Visited", value: "0"},
                            {label: "Saved", value: "0"},
                            {label: "Reviews", value: "0"},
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
                    <Text className="text-lg font-semibold text-primary mb-2">About HeritEdge</Text>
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

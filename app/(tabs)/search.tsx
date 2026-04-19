// app/(tabs)/search.tsx
import React, { useState, useEffect, useRef } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ActivityIndicator,
    FlatList,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    Image,
    Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { fetchSuggestions, fetchRoute, Suggestion, RouteResult } from "@/lib/api";

export default function SearchScreen() {
    const [fromInput, setFromInput]           = useState("");
    const [toInput, setToInput]               = useState("");
    const [fromSuggestions, setFromSuggestions] = useState<Suggestion[]>([]);
    const [toSuggestions, setToSuggestions]   = useState<Suggestion[]>([]);
    const [selectedFrom, setSelectedFrom]     = useState<Suggestion | null>(null);
    const [selectedTo, setSelectedTo]         = useState<Suggestion | null>(null);
    const [routeResult, setRouteResult]       = useState<RouteResult | null>(null);
    const [loadingRoute, setLoadingRoute]     = useState(false);
    const [loadingFrom, setLoadingFrom]       = useState(false);
    const [loadingTo, setLoadingTo]           = useState(false);
    const [error, setError]                   = useState<string | null>(null);

    // Debounced autocomplete
    const fromTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const toTimer   = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        setSelectedFrom(null);
        if (fromTimer.current) clearTimeout(fromTimer.current);
        if (fromInput.trim().length < 3) { setFromSuggestions([]); return; }
        setLoadingFrom(true);
        fromTimer.current = setTimeout(async () => {
            const results = await fetchSuggestions(fromInput).catch(() => []);
            setFromSuggestions(results);
            setLoadingFrom(false);
        }, 300);
    }, [fromInput]);

    useEffect(() => {
        setSelectedTo(null);
        if (toTimer.current) clearTimeout(toTimer.current);
        if (toInput.trim().length < 3) { setToSuggestions([]); return; }
        setLoadingTo(true);
        toTimer.current = setTimeout(async () => {
            const results = await fetchSuggestions(toInput).catch(() => []);
            setToSuggestions(results);
            setLoadingTo(false);
        }, 300);
    }, [toInput]);

    const getRoute = async () => {
        if (!selectedFrom || !selectedTo) return;
        setLoadingRoute(true);
        setError(null);
        setRouteResult(null);
        try {
            const result = await fetchRoute(selectedFrom, selectedTo);
            setRouteResult(result);
        } catch (err: any) {
            setError(err.message || "Failed to fetch route");
        } finally {
            setLoadingRoute(false);
        }
    };

    const formatDistance = (m: number) => `${(m / 1000).toFixed(2)} km`;
    const formatDuration = (s: number) => {
        const mins = Math.ceil(s / 60);
        if (mins < 60) return `${mins} min`;
        return `${Math.floor(mins / 60)}h ${mins % 60}min`;
    };

    const renderSuggestion = (item: Suggestion, onPress: (s: Suggestion) => void) => (
        <TouchableOpacity style={styles.suggestion} onPress={() => onPress(item)}>
            <Text style={styles.suggestionText}>{item.displayName}</Text>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={{ flex: 1, padding: 16 }}
            >
                <Text style={styles.title}>Route Finder</Text>

                {/* From */}
                <View style={styles.inputGroup}>
                    <TextInput
                        style={styles.input}
                        placeholder="From (min 3 letters)"
                        value={selectedFrom?.displayName ?? fromInput}
                        onChangeText={(t) => { setSelectedFrom(null); setFromInput(t); }}
                    />
                    {loadingFrom && <ActivityIndicator style={styles.loader} />}
                    {!selectedFrom && fromSuggestions.length > 0 && (
                        <FlatList
                            data={fromSuggestions}
                            keyExtractor={(i) => i.id}
                            nestedScrollEnabled
                            keyboardShouldPersistTaps="handled"
                            style={styles.suggestionList}
                            renderItem={({ item }) =>
                                renderSuggestion(item, (s) => {
                                    setSelectedFrom(s);
                                    setFromSuggestions([]);
                                })
                            }
                        />
                    )}
                </View>

                {/* To */}
                <View style={styles.inputGroup}>
                    <TextInput
                        style={styles.input}
                        placeholder="To (min 3 letters)"
                        value={selectedTo?.displayName ?? toInput}
                        onChangeText={(t) => { setSelectedTo(null); setToInput(t); }}
                    />
                    {loadingTo && <ActivityIndicator style={styles.loader} />}
                    {!selectedTo && toSuggestions.length > 0 && (
                        <FlatList
                            data={toSuggestions}
                            keyExtractor={(i) => i.id}
                            nestedScrollEnabled
                            keyboardShouldPersistTaps="handled"
                            style={styles.suggestionList}
                            renderItem={({ item }) =>
                                renderSuggestion(item, (s) => {
                                    setSelectedTo(s);
                                    setToSuggestions([]);
                                })
                            }
                        />
                    )}
                </View>

                <TouchableOpacity
                    style={[styles.button, !(selectedFrom && selectedTo) && styles.buttonDisabled]}
                    onPress={getRoute}
                    disabled={!selectedFrom || !selectedTo || loadingRoute}
                >
                    {loadingRoute
                        ? <ActivityIndicator color="#fff" />
                        : <Text style={styles.buttonText}>Show Route</Text>
                    }
                </TouchableOpacity>

                {error && <Text style={styles.error}>{error}</Text>}

                {routeResult && (
                    <>
                        <View style={styles.infoBox}>
                            <Text style={styles.infoText}>
                                Distance: {formatDistance(routeResult.distance_m)}
                            </Text>
                            <Text style={styles.infoText}>
                                Duration: {formatDuration(routeResult.duration_s)}
                            </Text>
                        </View>
                        <Image
                            source={{ uri: routeResult.static_map_url }}
                            style={styles.mapImage}
                            resizeMode="cover"
                        />
                    </>
                )}
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    title:          { fontSize: 24, fontWeight: "600", marginBottom: 16 },
    inputGroup:     { marginBottom: 16 },
    input:          { borderWidth: 1, borderColor: "#ccc", borderRadius: 4, padding: 8 },
    loader:         { position: "absolute", right: 16, top: 12 },
    suggestionList: { maxHeight: 160, marginTop: 8, borderWidth: 1, borderColor: "#eee", borderRadius: 4 },
    suggestion:     { padding: 10, borderBottomWidth: 1, borderColor: "#ddd" },
    suggestionText: { fontSize: 14, color: "#333" },
    button:         { backgroundColor: "#007AFF", padding: 12, borderRadius: 4, alignItems: "center", marginBottom: 16 },
    buttonDisabled: { backgroundColor: "#ccc" },
    buttonText:     { color: "#fff", fontWeight: "500" },
    error:          { color: "red", marginBottom: 16 },
    infoBox:        { backgroundColor: "#f9f9f9", padding: 12, borderRadius: 4, marginBottom: 12 },
    infoText:       { marginBottom: 4, fontSize: 15 },
    mapImage: {
        width: Dimensions.get("window").width - 32,
        height: 220,
        borderRadius: 8,
        marginBottom: 16,
    },
});

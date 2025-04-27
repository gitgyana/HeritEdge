// root/app/(tabs)/search.tsx
import React, { useState, useEffect } from "react";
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

const GEOAPIFY_API_KEY = "367198272ed14d6fa15995ba6e520c01";
// Bounding box for Odisha: [minLon, minLat, maxLon, maxLat]
const ODISHA_BBOX = "81.27,17.78,87.29,22.73";

type Suggestion = {
    id: string;
    displayName: string;
    coords: [number, number];
};

type RouteInfo = {
    distance: number;
    duration: number;
};

export default function SearchScreen() {
    const [fromInput, setFromInput] = useState<string>("");
    const [toInput, setToInput] = useState<string>("");
    const [fromSuggestions, setFromSuggestions] = useState<Suggestion[]>([]);
    const [toSuggestions, setToSuggestions] = useState<Suggestion[]>([]);
    const [selectedFrom, setSelectedFrom] = useState<Suggestion | null>(null);
    const [selectedTo, setSelectedTo] = useState<Suggestion | null>(null);
    const [routeInfo, setRouteInfo] = useState<RouteInfo | null>(null);
    const [staticMapUrl, setStaticMapUrl] = useState<string | null>(null);
    const [loadingRoute, setLoadingRoute] = useState<boolean>(false);
    const [loadingFromSuggest, setLoadingFromSuggest] = useState<boolean>(false);
    const [loadingToSuggest, setLoadingToSuggest] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    // Autocomplete suggestions limited to Odisha
    const fetchSuggestions = async (
        text: string,
        setter: React.Dispatch<React.SetStateAction<Suggestion[]>>,
        setLoading: React.Dispatch<React.SetStateAction<boolean>>
    ) => {
        if (text.trim().length < 3) {
            setter([]);
            return;
        }
        setLoading(true);
        try {
            const resp = await fetch(
                `https://api.geoapify.com/v1/geocode/autocomplete?text=${encodeURIComponent(
                    text
                )}&limit=5&filter=rect:${ODISHA_BBOX}&apiKey=${GEOAPIFY_API_KEY}`
            );
            const data = await resp.json();
            if (Array.isArray(data.features)) {
                setter(
                    data.features.map((f: any) => ({
                        id: String(f.properties.place_id || f.properties.osm_id),
                        displayName: f.properties.formatted,
                        coords: f.geometry.coordinates as [number, number],
                    }))
                );
            } else {
                setter([]);
            }
        } catch {
            setter([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        setSelectedFrom(null);
        fetchSuggestions(fromInput, setFromSuggestions, setLoadingFromSuggest);
    }, [fromInput]);

    useEffect(() => {
        setSelectedTo(null);
        fetchSuggestions(toInput, setToSuggestions, setLoadingToSuggest);
    }, [toInput]);

    // Fetch route and generate static map URL
    const getRoute = async () => {
        if (!selectedFrom || !selectedTo) return;
        setLoadingRoute(true);
        setError(null);
        setRouteInfo(null);
        setStaticMapUrl(null);
        try {
            const [lon1, lat1] = selectedFrom.coords;
            const [lon2, lat2] = selectedTo.coords;
            const resp = await fetch(
                `https://api.geoapify.com/v1/routing?waypoints=${lon1},${lat1}|${lon2},${lat2}&mode=drive&apiKey=${GEOAPIFY_API_KEY}`
            );
            const data = await resp.json();
            if (data.features?.length) {
                const props = data.features[0].properties;
                const coords: [number, number][] = data.features[0].geometry.coordinates;
                setRouteInfo({ distance: props.distance, duration: props.time });
                // compute bbox
                const lons = coords.map(c => c[0]);
                const lats = coords.map(c => c[1]);
                const minLon = Math.min(...lons);
                const maxLon = Math.max(...lons);
                const minLat = Math.min(...lats);
                const maxLat = Math.max(...lats);
                // create path and marker params
                const path = coords.map(c => `${c[0]},${c[1]}`).join("|");
                const marker = `${lon1},${lat1}|${lon2},${lat2}`;
                const mapUrl = `https://maps.geoapify.com/v1/staticmap?bbox=${minLon},${minLat},${maxLon},${maxLat}&path=weight:3|${path}&marker=${marker}&apiKey=${GEOAPIFY_API_KEY}`;
                setStaticMapUrl(mapUrl);
            } else {
                setError("No route found between selected locations.");
            }
        } catch (err: any) {
            setError(err.message || "Failed to fetch route");
        } finally {
            setLoadingRoute(false);
        }
    };

    const renderSuggestion = (
        item: Suggestion,
        onPress: (s: Suggestion) => void
    ) => (
        <TouchableOpacity
            style={styles.suggestion}
            onPress={() => onPress(item)}
        >
            <Text>{item.displayName}</Text>
        </TouchableOpacity>
    );

    const formatDistance = (m: number) => `${(m / 1000).toFixed(2)} km`;
    const formatDuration = (s: number) => `${Math.ceil(s / 60)} min`;

    return (
        <SafeAreaView style={{ flex: 1 }}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1, padding: 16 }}
            >
                <Text style={styles.title}>Route Finder</Text>

                {/* From Input & Suggestions */}
                <View style={styles.inputGroup}>
                    <TextInput
                        style={styles.input}
                        placeholder="From (min 3 letters)"
                        value={selectedFrom?.displayName || fromInput}
                        onChangeText={setFromInput}
                    />
                    {loadingFromSuggest && <ActivityIndicator style={styles.loader} />}
                    {!selectedFrom && fromSuggestions.length > 0 && (
                        <FlatList
                            data={fromSuggestions}
                            keyExtractor={i => i.id}
                            nestedScrollEnabled
                            keyboardShouldPersistTaps='handled'
                            style={styles.suggestionList}
                            renderItem={({ item }) => renderSuggestion(item, s => { setSelectedFrom(s); setFromSuggestions([]); })}
                        />
                    )}
                </View>

                {/* To Input & Suggestions */}
                <View style={styles.inputGroup}>
                    <TextInput
                        style={styles.input}
                        placeholder="To (min 3 letters)"
                        value={selectedTo?.displayName || toInput}
                        onChangeText={setToInput}
                    />
                    {loadingToSuggest && <ActivityIndicator style={styles.loader} />}
                    {!selectedTo && toSuggestions.length > 0 && (
                        <FlatList
                            data={toSuggestions}
                            keyExtractor={i => i.id}
                            nestedScrollEnabled
                            keyboardShouldPersistTaps='handled'
                            style={styles.suggestionList}
                            renderItem={({ item }) => renderSuggestion(item, s => { setSelectedTo(s); setToSuggestions([]); })}
                        />
                    )}
                </View>

                {/* Action Button */}
                <TouchableOpacity
                    style={[styles.button, !(selectedFrom && selectedTo) && styles.buttonDisabled]}
                    onPress={getRoute}
                    disabled={!selectedFrom || !selectedTo || loadingRoute}
                >
                    {loadingRoute ? <ActivityIndicator color='#fff' /> : <Text style={styles.buttonText}>Show Route</Text>}
                </TouchableOpacity>

                {error && <Text style={styles.error}>{error}</Text>}

                {routeInfo && staticMapUrl && (
                    <>
                        <View style={styles.infoBox}>
                            <Text style={styles.infoText}>Distance: {formatDistance(routeInfo.distance)}</Text>
                            <Text style={styles.infoText}>Duration: {formatDuration(routeInfo.duration)}</Text>
                        </View>
                        <Image
                            source={{ uri: staticMapUrl }}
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
    title: { fontSize: 24, fontWeight: '600', marginBottom: 16 },
    inputGroup: { marginBottom: 16 },
    input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 4, padding: 8 },
    loader: { position: 'absolute', right: 16, top: 12 },
    suggestionList: { maxHeight: 160, marginTop: 8, borderWidth: 1, borderColor: '#eee', borderRadius: 4 },
    suggestion: { padding: 8, borderBottomWidth: 1, borderColor: '#ddd' },
    button: { backgroundColor: '#007AFF', padding: 12, borderRadius: 4, alignItems: 'center', marginBottom: 16 },
    buttonDisabled: { backgroundColor: '#ccc' },
    buttonText: { color: '#fff', fontWeight: '500' },
    error: { color: 'red', marginBottom: 16 },
    infoBox: { backgroundColor: '#fff', padding: 12, borderRadius: 4, marginBottom: 16 },
    infoText: { marginBottom: 4 },
    mapImage: {
        width: Dimensions.get('window').width - 32,
        height: 200,
        borderRadius: 4,
        marginBottom: 16,
    },
});

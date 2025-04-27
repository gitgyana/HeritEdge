import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Platform, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { GLView } from 'expo-gl';
import { Renderer } from 'expo-three';
import * as THREE from 'three';

const ARScreen = () => {
    const navigation = useNavigation();
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        // Any setup or AR specific logic can go here
        const initializeAR = () => {
            try {
                // AR-specific initialization or logic
                console.log('AR Initialized');
            } catch (err) {
                setError('Failed to initialize AR');
                console.error('AR Initialization Error:', err);
            }
        };

        initializeAR();
    }, []);

    const handleBackButton = () => {
        if (navigation.canGoBack()) {
            navigation.goBack();
        } else {
            Alert.alert(
                "Warning",
                "No previous screen to go back to!",
                [{ text: "OK" }],
                { cancelable: false }
            );
        }
    };

    const onContextCreate = (gl: WebGLRenderingContext) => {
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(75, gl.drawingBufferWidth / gl.drawingBufferHeight, 0.1, 1000);
        const renderer = new Renderer({ gl });
        renderer.setSize(gl.drawingBufferWidth, gl.drawingBufferHeight);

        const geometry = new THREE.BoxGeometry();
        const material = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
        const cube = new THREE.Mesh(geometry, material);
        scene.add(cube);

        camera.position.z = 5;

        const animate = () => {
            requestAnimationFrame(animate);
            cube.rotation.x += 0.01;
            cube.rotation.y += 0.01;
            renderer.render(scene, camera);
            gl.endFrameEXP();
        };

        animate();
    };

    return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            {error ? (
                <View>
                    <Text style={{ color: 'red', fontSize: 18 }}>
                        Oops, something went wrong! {error}
                    </Text>
                    <TouchableOpacity onPress={() => setError(null)}>
                        <Text style={{ color: 'blue', fontSize: 16 }}>Try Again</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <View>
                    <Text style={{ fontSize: 20 }}>AR Screen</Text>
                    <GLView style={{ flex: 1, width: '100%', height: 400 }} onContextCreate={onContextCreate} />
                    <TouchableOpacity onPress={handleBackButton}>
                        <Text style={{ color: 'blue', fontSize: 16 }}>Go Back</Text>
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
};

export default ARScreen;

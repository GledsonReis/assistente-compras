import { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { Stack } from 'expo-router';
import { PaperProvider, MD3DarkTheme, MD3LightTheme, Text } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useColorScheme } from 'react-native';
import { initDatabase } from '../src/db/database';
import { ItemsProvider } from '../src/contexts/ItemsContext';
import { FinanceiroProvider } from '../src/contexts/FinanceiroContext';

export default function RootLayout() {
    const colorScheme = useColorScheme();
    const theme = colorScheme === 'dark' ? MD3DarkTheme : MD3LightTheme;
    const [dbReady, setDbReady] = useState(false);

    useEffect(() => {
        initDatabase()
            .then(() => setDbReady(true))
            .catch((err) => console.error('Erro ao inicializar banco:', err));
    }, []);

    if (!dbReady) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' }}>
                <ActivityIndicator size="large" />
            </View>
        );
    }

    return (
        <SafeAreaProvider>
            <PaperProvider theme={theme}>
                <FinanceiroProvider>
                    <ItemsProvider>
                        <Stack screenOptions={{ headerShown: false }} />
                    </ItemsProvider>
                </FinanceiroProvider>
            </PaperProvider>
        </SafeAreaProvider>
    );
}

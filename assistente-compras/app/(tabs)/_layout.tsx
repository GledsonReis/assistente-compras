import { Tabs } from 'expo-router';
import { useTheme } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function TabsLayout() {
    const theme = useTheme();

    return (
        <Tabs
            screenOptions={{
                headerShown: !!true,
                tabBarActiveTintColor: theme.colors.primary,
                tabBarStyle: { backgroundColor: theme.colors.surface },
                headerStyle: { backgroundColor: theme.colors.surface },
                headerTintColor: theme.colors.onSurface,
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Lista',
                    tabBarIcon: ({ color, size }) => (
                        <MaterialCommunityIcons name="format-list-bulleted" size={size} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="sugestoes"
                options={{
                    title: 'Sugestões',
                    tabBarIcon: ({ color, size }) => (
                        <MaterialCommunityIcons name="lightbulb-outline" size={size} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="perfil"
                options={{
                    title: 'Perfil',
                    tabBarIcon: ({ color, size }) => (
                        <MaterialCommunityIcons name="wallet-outline" size={size} color={color} />
                    ),
                }}
            />
        </Tabs>
    );
}

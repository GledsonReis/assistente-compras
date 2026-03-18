import React from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { FAB, Text, useTheme } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useItems } from '../../src/contexts/ItemsContext';
import { ItemCard } from '../../src/components/ItemCard';
import { FiltroChips } from '../../src/components/FiltroChips';
import { FiltroOrdem } from '../../src/types';

export default function ListaScreen() {
    const theme = useTheme();
    const router = useRouter();
    const { itens, filtro, setFiltro } = useItems();

    const todosComprados = !!(itens.length > 0 && itens.every((i) => !!i.comprado));

    function handleFiltroChange(novoFiltro: FiltroOrdem) {
        setFiltro(novoFiltro);
    }

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <FiltroChips filtroAtivo={filtro} onFiltroChange={handleFiltroChange} />

            {itens.length === 0 ? (
                <View style={styles.emptyState}>
                    <Text variant="headlineSmall">🛒</Text>
                    <Text variant="bodyLarge" style={{ color: theme.colors.onSurfaceVariant }}>
                        Sua lista está vazia.
                    </Text>
                    <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                        Toque no "+" para adicionar um item.
                    </Text>
                </View>
            ) : todosComprados ? (
                <View style={styles.emptyState}>
                    <Text variant="headlineSmall">🎉</Text>
                    <Text variant="bodyLarge" style={{ textAlign: 'center', color: theme.colors.primary }}>
                        Parabéns! Você já comprou todos os itens da lista.
                    </Text>
                </View>
            ) : (
                <FlatList
                    data={itens}
                    keyExtractor={(item) => String(item.id)}
                    renderItem={({ item }) => <ItemCard item={item} />}
                    contentContainerStyle={styles.list}
                />
            )}

            <FAB
                icon="plus"
                style={[styles.fab, { backgroundColor: theme.colors.primary }]}
                color={theme.colors.onPrimary}
                onPress={() => router.push('/item/novo')}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    list: { paddingBottom: 80 },
    emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 24 },
    fab: { position: 'absolute', right: 16, bottom: 16 },
});

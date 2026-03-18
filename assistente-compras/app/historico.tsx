import React, { useState, useEffect } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { Text, useTheme, Appbar } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { HistoricoSaldo } from '../src/types';
import { HistoricoRepository } from '../src/repositories/perfilRepository';
import { HistoricoItem } from '../src/components/HistoricoItem';

export default function HistoricoScreen() {
    const theme = useTheme();
    const router = useRouter();
    const [historico, setHistorico] = useState<HistoricoSaldo[]>([]);

    useEffect(() => {
        HistoricoRepository.getAll().then(setHistorico);
    }, []);

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <Appbar.Header>
                <Appbar.BackAction onPress={() => router.back()} />
                <Appbar.Content title="Histórico de Saldo" />
            </Appbar.Header>

            {historico.length === 0 ? (
                <View style={styles.empty}>
                    <Text variant="bodyLarge" style={{ color: theme.colors.onSurfaceVariant }}>
                        Nenhuma alteração de saldo registrada.
                    </Text>
                </View>
            ) : (
                <FlatList
                    data={historico}
                    keyExtractor={(r) => String(r.id)}
                    renderItem={({ item }) => <HistoricoItem registro={item} />}
                    contentContainerStyle={styles.list}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    list: { paddingHorizontal: 16 },
    empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});

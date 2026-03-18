import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { Chip, useTheme } from 'react-native-paper';
import { FiltroOrdem } from '../types';

const FILTROS: { valor: FiltroOrdem; label: string; icon: string }[] = [
    { valor: 'padrao', label: 'Padrão', icon: 'sort-calendar-descending' },
    { valor: 'prioridade', label: 'Prioridade', icon: 'flag-outline' },
    { valor: 'necessarios', label: 'Necessários', icon: 'star-outline' },
    { valor: 'valor', label: 'Mais Barato', icon: 'currency-brl' },
    { valor: 'prazo', label: 'Prazo', icon: 'calendar-clock' },
    { valor: 'dificuldade', label: 'Mais Fácil', icon: 'emoticon-happy-outline' },
];

interface FiltroChipsProps {
    filtroAtivo: FiltroOrdem;
    onFiltroChange: (filtro: FiltroOrdem) => void;
}

export function FiltroChips({ filtroAtivo, onFiltroChange }: FiltroChipsProps) {
    const theme = useTheme();

    return (
        <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.container}
        >
            {FILTROS.map((f) => (
                <Chip
                    key={f.valor}
                    selected={!!(filtroAtivo === f.valor)}
                    onPress={() => onFiltroChange(f.valor)}
                    icon={f.icon}
                    style={[
                        styles.chip,
                        filtroAtivo === f.valor && { backgroundColor: theme.colors.primaryContainer },
                    ]}
                    compact={!!true}
                >
                    {f.label}
                </Chip>
            ))}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { paddingHorizontal: 12, paddingVertical: 8, gap: 8 },
    chip: { borderRadius: 20 },
});

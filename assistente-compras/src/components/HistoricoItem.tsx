import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { HistoricoSaldo, formatarMoeda } from '../types';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface HistoricoItemProps {
    registro: HistoricoSaldo;
}

export function HistoricoItem({ registro }: HistoricoItemProps) {
    const theme = useTheme();
    const diff = registro.valor_novo - registro.valor_anterior;
    const sinal = diff >= 0 ? '+' : '';
    const diffColor = diff >= 0 ? theme.colors.primary : theme.colors.error;

    return (
        <View style={[styles.container, { borderBottomColor: theme.colors.outlineVariant }]}>
            <View style={styles.valores}>
                <Text variant="bodyMedium">
                    {formatarMoeda(registro.valor_anterior)} → {formatarMoeda(registro.valor_novo)}
                </Text>
                <Text variant="bodySmall" style={{ color: diffColor }}>
                    {sinal}{formatarMoeda(diff)}
                </Text>
            </View>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                {format(new Date(registro.alterado_em), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { paddingVertical: 12, borderBottomWidth: 1 },
    valores: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 },
});

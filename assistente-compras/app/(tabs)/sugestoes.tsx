import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text, Button, Card, Divider, useTheme } from 'react-native-paper';
import { useItems } from '../../src/contexts/ItemsContext';
import { useFinanceiro } from '../../src/contexts/FinanceiroContext';
import { gerarSugestoes, podeSugerirSugestoes } from '../../src/services/sugestaoService';
import { Item, formatarMoeda, valorTotal } from '../../src/types';

export default function SugestoesScreen() {
    const theme = useTheme();
    const { itens } = useItems();
    const { perfil } = useFinanceiro();
    const [sugestoes, setSugestoes] = useState<Item[]>([]);
    const [gerado, setGerado] = useState(false);

    const podeGerar = perfil ? podeSugerirSugestoes(itens, perfil) : false;

    function handleGerar() {
        if (!perfil) return;
        const resultado = gerarSugestoes(itens, perfil);
        setSugestoes(resultado);
        setGerado(true);
    }

    const totalSugestao = sugestoes.reduce((acc, i) => acc + valorTotal(i), 0);
    const saldoRestante = (perfil?.valor_disponivel ?? 0) - totalSugestao;

    return (
        <ScrollView
            style={[styles.container, { backgroundColor: theme.colors.background }]}
            contentContainerStyle={styles.content}
        >
            <Card style={styles.card}>
                <Card.Content>
                    <Text variant="titleMedium">Sugestão de compras do mês</Text>
                    <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginTop: 4 }}>
                        Baseada no seu saldo, situação financeira e prazo de fechamento.
                    </Text>
                </Card.Content>
                <Card.Actions>
                    <Button
                        mode="contained"
                        onPress={handleGerar}
                        disabled={!podeGerar}
                    >
                        Gerar Sugestões
                    </Button>
                </Card.Actions>
            </Card>

            {!podeGerar && (
                <Text variant="bodyMedium" style={[styles.aviso, { color: theme.colors.onSurfaceVariant }]}>
                    {perfil?.valor_disponivel === 0
                        ? 'Informe um saldo disponível no Perfil para gerar sugestões.'
                        : 'Não há itens pendentes na lista.'}
                </Text>
            )}

            {gerado && sugestoes.length === 0 && (
                <Text variant="bodyMedium" style={[styles.aviso, { color: theme.colors.onSurfaceVariant }]}>
                    Nenhum item cabe no orçamento disponível.
                </Text>
            )}

            {gerado && sugestoes.length > 0 && (
                <Card style={styles.card}>
                    <Card.Content>
                        {sugestoes.map((item, idx) => (
                            <View key={item.id}>
                                <View style={styles.sugestaoItem}>
                                    <Text variant="bodyMedium" style={{ flex: 1 }}>{item.nome}</Text>
                                    <Text variant="bodyMedium">{formatarMoeda(valorTotal(item))}</Text>
                                </View>
                                {idx < sugestoes.length - 1 && <Divider style={{ marginVertical: 4 }} />}
                            </View>
                        ))}
                    </Card.Content>
                    <Divider />
                    <Card.Content style={{ marginTop: 8 }}>
                        <View style={styles.sugestaoItem}>
                            <Text variant="titleSmall">Total estimado</Text>
                            <Text variant="titleSmall">{formatarMoeda(totalSugestao)}</Text>
                        </View>
                        <View style={styles.sugestaoItem}>
                            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>Saldo restante</Text>
                            <Text variant="bodySmall" style={{ color: saldoRestante >= 0 ? theme.colors.primary : theme.colors.error }}>
                                {formatarMoeda(saldoRestante)}
                            </Text>
                        </View>
                    </Card.Content>
                </Card>
            )}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    content: { padding: 16, gap: 12 },
    card: { borderRadius: 12 },
    sugestaoItem: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
    aviso: { textAlign: 'center', marginTop: 24 },
});

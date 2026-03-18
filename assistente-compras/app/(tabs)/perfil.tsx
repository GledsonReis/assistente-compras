import React, { useState, useEffect } from 'react';
import { StyleSheet, View, ScrollView } from 'react-native';
import { Text, TextInput, Button, Card, SegmentedButtons, Snackbar, useTheme } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useFinanceiro } from '../../src/contexts/FinanceiroContext';
import { SituacaoFinanceira, SITUACAO_LABELS, formatarMoeda } from '../../src/types';

export default function PerfilScreen() {
    const theme = useTheme();
    const router = useRouter();
    const { perfil, atualizarSaldo, atualizarSituacao, atualizarDiaFechamento } = useFinanceiro();

    const [saldoInput, setSaldoInput] = useState('');
    const [diaInput, setDiaInput] = useState('');
    const [snackbarVisivel, setSnackbarVisivel] = useState(false);
    const [snackbarMsg, setSnackbarMsg] = useState('');

    useEffect(() => {
        if (perfil) {
            setSaldoInput(perfil.valor_disponivel.toFixed(2).replace('.', ','));
            setDiaInput(perfil.dia_fechamento_fatura?.toString() ?? '');
        }
    }, [perfil]);

    async function handleSalvarSaldo() {
        const valor = parseFloat(saldoInput.replace(',', '.'));
        if (isNaN(valor) || valor < 0) return;
        await atualizarSaldo(valor);
        setSnackbarMsg('Saldo atualizado com sucesso!');
        setSnackbarVisivel(true);
    }

    async function handleSituacaoChange(situacao: string) {
        await atualizarSituacao(situacao as SituacaoFinanceira);
    }

    async function handleSalvarDia() {
        const dia = diaInput.trim() === '' ? null : parseInt(diaInput, 10);
        if (dia !== null && (isNaN(dia) || dia < 1 || dia > 31)) return;
        await atualizarDiaFechamento(dia);
        setSnackbarMsg('Configurações salvas!');
        setSnackbarVisivel(true);
    }

    return (
        <ScrollView
            style={[styles.container, { backgroundColor: theme.colors.background }]}
            contentContainerStyle={styles.content}
        >
            <Card style={styles.card}>
                <Card.Title title="Saldo Disponível" />
                <Card.Content>
                    {perfil && (
                        <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginBottom: 8 }}>
                            Atual: {formatarMoeda(perfil.valor_disponivel)}
                        </Text>
                    )}
                    <TextInput
                        label="Valor disponível (R$)"
                        value={saldoInput}
                        onChangeText={setSaldoInput}
                        keyboardType="decimal-pad"
                        mode="outlined"
                    />
                </Card.Content>
                <Card.Actions>
                    <Button mode="contained" onPress={handleSalvarSaldo}>Salvar Saldo</Button>
                    <Button onPress={() => router.push('/historico')}>Ver Histórico</Button>
                </Card.Actions>
            </Card>

            <Card style={styles.card}>
                <Card.Title title="Situação Financeira" />
                <Card.Content>
                    <SegmentedButtons
                        value={perfil?.situacao_financeira ?? 'moderado'}
                        onValueChange={handleSituacaoChange}
                        buttons={[
                            { value: 'folgado', label: SITUACAO_LABELS.folgado },
                            { value: 'moderado', label: SITUACAO_LABELS.moderado },
                            { value: 'apertado', label: SITUACAO_LABELS.apertado },
                        ]}
                    />
                </Card.Content>
            </Card>

            <Card style={styles.card}>
                <Card.Title title="Fechamento de Fatura" />
                <Card.Content>
                    <TextInput
                        label="Dia do fechamento (1–31)"
                        value={diaInput}
                        onChangeText={setDiaInput}
                        keyboardType="numeric"
                        mode="outlined"
                        placeholder="Deixe vazio se não tiver"
                    />
                </Card.Content>
                <Card.Actions>
                    <Button mode="contained" onPress={handleSalvarDia}>Salvar</Button>
                </Card.Actions>
            </Card>

            <Snackbar
                visible={!!snackbarVisivel}
                onDismiss={() => setSnackbarVisivel(false)}
                duration={2500}
            >
                {snackbarMsg}
            </Snackbar>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    content: { padding: 16, gap: 12 },
    card: { borderRadius: 12 },
});

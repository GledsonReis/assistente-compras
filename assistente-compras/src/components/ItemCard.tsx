import React, { useState } from 'react';
import { StyleSheet, View, Alert } from 'react-native';
import { Card, Text, IconButton, Chip, useTheme, Dialog, Portal, Button } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { Item, formatarMoeda, valorTotal, prazoVencido, prazoProximo, DIFICULDADE_LABELS, TIPO_PRECO_LABELS } from '../types';
import { PerfilFinanceiro } from '../types';
import { useItems } from '../contexts/ItemsContext';
import { useFinanceiro } from '../contexts/FinanceiroContext';
import { PerfilRepository } from '../repositories/perfilRepository';

interface ItemCardProps {
    item: Item;
}

export function ItemCard({ item }: ItemCardProps) {
    const theme = useTheme();
    const router = useRouter();
    const { excluirItem, toggleComprado } = useItems();
    const { perfil, recarregar: recarregarPerfil } = useFinanceiro();

    const [dialogSubtracaoVisivel, setDialogSubtracaoVisivel] = useState(false);
    const [dialogExclusaoVisivel, setDialogExclusaoVisivel] = useState(false);
    const [itemParaSubtrair, setItemParaSubtrair] = useState<Item | null>(null);

    const vencido = prazoVencido(item.prazo_compra);
    const proximo = !vencido && prazoProximo(item.prazo_compra);

    const prazoColor = vencido
        ? theme.colors.error
        : proximo
            ? '#F59E0B'
            : theme.colors.onSurfaceVariant;

    async function handleToggleComprado() {
        if (!perfil) return;
        const itemParaDialog = await toggleComprado(item.id, perfil);
        if (itemParaDialog) {
            setItemParaSubtrair(itemParaDialog);
            setDialogSubtracaoVisivel(true);
        }
    }

    async function handleConfirmarSubtracao() {
        if (!itemParaSubtrair || !perfil) return;
        const custo = valorTotal(itemParaSubtrair);
        await PerfilRepository.updateSaldo(perfil.valor_disponivel - custo);
        await recarregarPerfil();
        setDialogSubtracaoVisivel(false);
        setItemParaSubtrair(null);
    }

    function handleRecusarSubtracao() {
        setDialogSubtracaoVisivel(false);
        setItemParaSubtrair(null);
    }

    async function handleExcluir() {
        await excluirItem(item.id);
        setDialogExclusaoVisivel(false);
    }

    const totalFormatado = item.valor !== null ? formatarMoeda(valorTotal(item)) : null;
    const cardBackground = !!item.comprado ? theme.colors.surfaceVariant : theme.colors.surface;

    return (
        <>
            <Card
                style={[styles.card, { backgroundColor: cardBackground }]}
                onPress={() => router.push(`/item/${item.id}`)}
            >
                <Card.Content>
                    <View style={styles.header}>
                        <Text
                            variant="titleMedium"
                            style={[styles.nome, !!item.comprado && styles.nomeComprado]}
                            numberOfLines={1}
                        >
                            {item.nome}
                        </Text>
                        <View style={styles.acoes}>
                            <IconButton
                                icon={!!item.comprado ? 'check-circle' : 'circle-outline'}
                                iconColor={!!item.comprado ? theme.colors.primary : theme.colors.onSurfaceVariant}
                                size={22}
                                onPress={handleToggleComprado}
                            />
                            <IconButton
                                icon="delete-outline"
                                iconColor={theme.colors.error}
                                size={22}
                                onPress={() => setDialogExclusaoVisivel(true)}
                            />
                        </View>
                    </View>

                    <View style={styles.chips}>
                        {totalFormatado && (
                            <Chip compact style={styles.chip}>{totalFormatado}</Chip>
                        )}
                        {item.dificuldade && (
                            <Chip compact style={styles.chip}>{DIFICULDADE_LABELS[item.dificuldade]}</Chip>
                        )}
                        {!!item.necessario && (
                            <Chip compact icon="star" style={[styles.chip, { backgroundColor: theme.colors.primaryContainer }]}>
                                Necessário
                            </Chip>
                        )}
                        {item.tipo_preco && (
                            <Chip compact style={styles.chip}>{TIPO_PRECO_LABELS[item.tipo_preco]}</Chip>
                        )}
                    </View>

                    {item.prazo_compra && (
                        <Text variant="bodySmall" style={[styles.prazo, { color: prazoColor }]}>
                            {!!vencido ? '⚠ Prazo vencido: ' : '📅 '}{new Date(item.prazo_compra + 'T00:00:00').toLocaleDateString('pt-BR')}
                        </Text>
                    )}
                </Card.Content>
            </Card>

            {/* Diálogo US4: subtração de saldo */}
            <Portal>
                <Dialog visible={!!dialogSubtracaoVisivel} onDismiss={handleRecusarSubtracao}>
                    <Dialog.Title>Subtrair do saldo disponível?</Dialog.Title>
                    <Dialog.Content>
                        <Text>
                            Deseja subtrair {itemParaSubtrair ? formatarMoeda(valorTotal(itemParaSubtrair)) : ''} do seu saldo disponível ({perfil ? formatarMoeda(perfil.valor_disponivel) : ''})?
                        </Text>
                    </Dialog.Content>
                    <Dialog.Actions>
                        <Button onPress={handleRecusarSubtracao}>Não</Button>
                        <Button mode="contained" onPress={handleConfirmarSubtracao}>Sim</Button>
                    </Dialog.Actions>
                </Dialog>

                {/* Diálogo de confirmação de exclusão */}
                <Dialog visible={!!dialogExclusaoVisivel} onDismiss={() => setDialogExclusaoVisivel(false)}>
                    <Dialog.Title>Excluir item?</Dialog.Title>
                    <Dialog.Content>
                        <Text>Tem certeza que deseja excluir "{item.nome}"?</Text>
                    </Dialog.Content>
                    <Dialog.Actions>
                        <Button onPress={() => setDialogExclusaoVisivel(false)}>Cancelar</Button>
                        <Button mode="contained" buttonColor={theme.colors.error} textColor={theme.colors.onError} onPress={handleExcluir}>
                            Excluir
                        </Button>
                    </Dialog.Actions>
                </Dialog>
            </Portal>
        </>
    );

}

const styles = StyleSheet.create({
    card: { marginHorizontal: 12, marginVertical: 5, borderRadius: 12 },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    nome: { flex: 1, fontWeight: '600' },
    nomeComprado: { textDecorationLine: 'line-through', opacity: 0.5 },
    acoes: { flexDirection: 'row' },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 6 },
    chip: { borderRadius: 8 },
    prazo: { marginTop: 6 },
});

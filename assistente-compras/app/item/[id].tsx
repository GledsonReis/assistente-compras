import React, { useState, useEffect } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { TextInput, Button, Switch, Text, useTheme, SegmentedButtons, HelperText, Appbar, ActivityIndicator } from 'react-native-paper';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useItems } from '../../src/contexts/ItemsContext';
import { ItemRepository } from '../../src/repositories/itemRepository';
import { Item, TipoPreco, Dificuldade } from '../../src/types';

const TIPO_PRECO_OPTIONS = [
    { value: 'muito_barato', label: 'M. Barato' },
    { value: 'barato', label: 'Barato' },
    { value: 'normal', label: 'Normal' },
    { value: 'caro', label: 'Caro' },
    { value: 'muito_caro', label: 'M. Caro' },
];

const DIFICULDADE_OPTIONS = [
    { value: 'muito_facil', label: 'M. Fácil' },
    { value: 'facil', label: 'Fácil' },
    { value: 'medio', label: 'Médio' },
    { value: 'dificil', label: 'Difícil' },
    { value: 'muito_dificil', label: 'M. Difícil' },
];

export default function EditarItemScreen() {
    const theme = useTheme();
    const router = useRouter();
    const { id } = useLocalSearchParams<{ id: string }>();
    const { editarItem } = useItems();

    const [item, setItem] = useState<Item | null>(null);
    const [carregando, setCarregando] = useState(true);

    const [nome, setNome] = useState('');
    const [nomeError, setNomeError] = useState('');
    const [valor, setValor] = useState('');
    const [quantidade, setQuantidade] = useState('1');
    const [tipoPreco, setTipoPreco] = useState<TipoPreco | null>(null);
    const [prioridade, setPrioridade] = useState('99');
    const [necessario, setNecessario] = useState(false);
    const [preRequisito, setPreRequisito] = useState('');
    const [dificuldade, setDificuldade] = useState<Dificuldade | null>(null);
    const [prazoCompra, setPrazoCompra] = useState<Date | null>(null);
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [salvando, setSalvando] = useState(false);

    useEffect(() => {
        async function carregar() {
            if (!id) return;
            const found = await ItemRepository.getById(Number(id));
            if (!found) { router.replace('/(tabs)'); return; }
            setItem(found);
            setNome(found.nome);
            setValor(found.valor?.toFixed(2).replace('.', ',') ?? '');
            setQuantidade(String(found.quantidade));
            setTipoPreco(found.tipo_preco);
            setPrioridade(String(found.prioridade));
            setNecessario(found.necessario);
            setPreRequisito(found.pre_requisito ?? '');
            setDificuldade(found.dificuldade);
            setPrazoCompra(found.prazo_compra ? new Date(found.prazo_compra + 'T00:00:00') : null);
            setCarregando(false);
        }
        carregar();
    }, [id]);

    async function handleSalvar() {
        if (nome.trim().length === 0) { setNomeError('Nome é obrigatório.'); return; }
        setNomeError('');
        setSalvando(true);
        try {
            await editarItem(Number(id), {
                nome: nome.trim(),
                valor: valor ? parseFloat(valor.replace(',', '.')) : null,
                quantidade: parseInt(quantidade, 10) || 1,
                tipo_preco: tipoPreco,
                prioridade: parseInt(prioridade, 10) || 99,
                necessario,
                pre_requisito: preRequisito.trim() || null,
                dificuldade,
                prazo_compra: prazoCompra ? prazoCompra.toISOString().split('T')[0] : null,
            });
            router.back();
        } finally {
            setSalvando(false);
        }
    }

    if (carregando) {
        return <ActivityIndicator style={{ flex: 1 }} />;
    }

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <Appbar.Header>
                <Appbar.BackAction onPress={() => router.back()} />
                <Appbar.Content title="Editar Item" />
            </Appbar.Header>

            <ScrollView contentContainerStyle={styles.form}>
                <TextInput label="Nome *" value={nome} onChangeText={setNome} mode="outlined" error={!!nomeError} />
                {!!nomeError && <HelperText type="error">{nomeError}</HelperText>}

                <TextInput label="Valor (R$)" value={valor} onChangeText={setValor} keyboardType="decimal-pad" mode="outlined" />
                <TextInput label="Quantidade" value={quantidade} onChangeText={setQuantidade} keyboardType="numeric" mode="outlined" />
                <TextInput label="Prioridade (0 = mais prioritário)" value={prioridade} onChangeText={setPrioridade} keyboardType="numeric" mode="outlined" />

                <Text variant="labelLarge" style={styles.label}>Tipo de Preço</Text>
                <SegmentedButtons value={tipoPreco ?? ''} onValueChange={(v) => setTipoPreco(v as TipoPreco || null)} buttons={TIPO_PRECO_OPTIONS} />

                <Text variant="labelLarge" style={styles.label}>Dificuldade de Compra</Text>
                <SegmentedButtons value={dificuldade ?? ''} onValueChange={(v) => setDificuldade(v as Dificuldade || null)} buttons={DIFICULDADE_OPTIONS} />

                <View style={styles.switchRow}>
                    <Text variant="bodyMedium">Necessário</Text>
                    <Switch value={!!necessario} onValueChange={setNecessario} />
                </View>

                <TextInput label="Pré-requisito (opcional)" value={preRequisito} onChangeText={setPreRequisito} multiline mode="outlined" />

                <View style={styles.dateRow}>
                    <Button mode="outlined" onPress={() => setShowDatePicker(true)} style={styles.dateButton}>
                        {prazoCompra ? `Prazo: ${prazoCompra.toLocaleDateString('pt-BR')}` : 'Definir prazo de compra'}
                    </Button>
                    {prazoCompra && (
                        <Button mode="text" onPress={() => setPrazoCompra(null)} textColor={theme.colors.error}>
                            Remover
                        </Button>
                    )}
                </View>
                {showDatePicker && (
                    <DateTimePicker
                        value={prazoCompra ?? new Date()}
                        mode="date"
                        onChange={(_, date) => { setShowDatePicker(false); if (date) setPrazoCompra(date); }}
                    />
                )}


                <Button mode="contained" onPress={handleSalvar} loading={salvando} disabled={salvando} style={styles.saveButton}>
                    Salvar Alterações
                </Button>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    form: { padding: 16, gap: 12 },
    label: { marginTop: 8 },
    switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8 },
    dateRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    dateButton: { borderRadius: 8, flex: 1 },
    saveButton: { marginTop: 8, borderRadius: 8 },
});

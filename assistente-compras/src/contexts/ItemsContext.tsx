import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { Item, FiltroOrdem } from '../types';
import { ItemRepository } from '../repositories/itemRepository';
import { PerfilFinanceiro } from '../types';
import { podeSugerirSubtracao, } from '../services/sugestaoService';
import { PerfilRepository } from '../repositories/perfilRepository';

interface ItemsContextValue {
    itens: Item[];
    filtro: FiltroOrdem;
    loading: boolean;
    recarregar: () => Promise<void>;
    setFiltro: (filtro: FiltroOrdem) => void;
    adicionarItem: (item: Omit<Item, 'id' | 'criado_em' | 'atualizado_em'>) => Promise<void>;
    editarItem: (id: number, item: Partial<Omit<Item, 'id' | 'criado_em'>>) => Promise<void>;
    excluirItem: (id: number) => Promise<void>;
    /**
     * Marca/desmarca o item como comprado.
     * Retorna null se não deve sugerir subtração.
     * Retorna o item atualizado se deve exibir o diálogo de subtração (US4).
     */
    toggleComprado: (id: number, perfil: PerfilFinanceiro) => Promise<Item | null>;
}

const ItemsContext = createContext<ItemsContextValue | null>(null);

export function ItemsProvider({ children }: { children: React.ReactNode }) {
    const [itens, setItens] = useState<Item[]>([]);
    const [filtro, setFiltro] = useState<FiltroOrdem>('padrao');
    const [loading, setLoading] = useState(false);

    const recarregar = useCallback(async () => {
        setLoading(true);
        try {
            const lista = await ItemRepository.getAll(filtro);
            setItens(lista);
        } finally {
            setLoading(false);
        }
    }, [filtro]);

    useEffect(() => {
        recarregar();
    }, [recarregar]);

    const adicionarItem = useCallback(
        async (item: Omit<Item, 'id' | 'criado_em' | 'atualizado_em'>) => {
            await ItemRepository.insert(item);
            await recarregar();
        },
        [recarregar]
    );

    const editarItem = useCallback(
        async (id: number, item: Partial<Omit<Item, 'id' | 'criado_em'>>) => {
            await ItemRepository.update(id, item);
            await recarregar();
        },
        [recarregar]
    );

    const excluirItem = useCallback(
        async (id: number) => {
            await ItemRepository.deleteById(id);
            await recarregar();
        },
        [recarregar]
    );

    const toggleComprado = useCallback(
        async (id: number, perfil: PerfilFinanceiro): Promise<Item | null> => {
            const novoEstado = await ItemRepository.toggleComprado(id);
            await recarregar();

            // Só oferece subtração quando o item foi marcado como COMPRADO
            if (!novoEstado) return null;

            const itemAtualizado = await ItemRepository.getById(id);
            if (!itemAtualizado) return null;

            return podeSugerirSubtracao(itemAtualizado, perfil) ? itemAtualizado : null;
        },
        [recarregar]
    );

    return (
        <ItemsContext.Provider
            value={{ itens, filtro, loading, recarregar, setFiltro, adicionarItem, editarItem, excluirItem, toggleComprado }}
        >
            {children}
        </ItemsContext.Provider>
    );
}

export function useItems(): ItemsContextValue {
    const ctx = useContext(ItemsContext);
    if (!ctx) throw new Error('useItems deve ser usado dentro de ItemsProvider');
    return ctx;
}

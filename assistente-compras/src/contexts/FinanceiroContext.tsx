import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { PerfilFinanceiro, SituacaoFinanceira } from '../types';
import { PerfilRepository } from '../repositories/perfilRepository';

interface FinanceiroContextValue {
    perfil: PerfilFinanceiro | null;
    loading: boolean;
    recarregar: () => Promise<void>;
    atualizarSaldo: (novoValor: number) => Promise<void>;
    atualizarSituacao: (situacao: SituacaoFinanceira) => Promise<void>;
    atualizarDiaFechamento: (dia: number | null) => Promise<void>;
}

const FinanceiroContext = createContext<FinanceiroContextValue | null>(null);

export function FinanceiroProvider({ children }: { children: React.ReactNode }) {
    const [perfil, setPerfil] = useState<PerfilFinanceiro | null>(null);
    const [loading, setLoading] = useState(false);

    const recarregar = useCallback(async () => {
        setLoading(true);
        try {
            const p = await PerfilRepository.get();
            setPerfil(p);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        recarregar();
    }, [recarregar]);

    const atualizarSaldo = useCallback(
        async (novoValor: number) => {
            await PerfilRepository.updateSaldo(novoValor);
            await recarregar();
        },
        [recarregar]
    );

    const atualizarSituacao = useCallback(
        async (situacao: SituacaoFinanceira) => {
            await PerfilRepository.updateSituacao(situacao);
            await recarregar();
        },
        [recarregar]
    );

    const atualizarDiaFechamento = useCallback(
        async (dia: number | null) => {
            await PerfilRepository.updateDiaFechamento(dia);
            await recarregar();
        },
        [recarregar]
    );

    return (
        <FinanceiroContext.Provider
            value={{ perfil, loading, recarregar, atualizarSaldo, atualizarSituacao, atualizarDiaFechamento }}
        >
            {children}
        </FinanceiroContext.Provider>
    );
}

export function useFinanceiro(): FinanceiroContextValue {
    const ctx = useContext(FinanceiroContext);
    if (!ctx) throw new Error('useFinanceiro deve ser usado dentro de FinanceiroProvider');
    return ctx;
}

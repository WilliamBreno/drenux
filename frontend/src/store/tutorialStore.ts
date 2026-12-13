import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { useAuthStore } from './authStore';

// Tutorial guiado do painel (components/admin/TutorialPainel.tsx). Fica num
// store porque o tour atravessa várias telas do /admin: a página troca, o
// passo atual continua.
//
// Guardado no sessionStorage (só nesta aba): assim o tour sobrevive a ir e
// voltar do Mercado Pago no passo de conectar a conta, que recarrega a
// página. O logout fecha o tour (ver o subscribe no fim do arquivo).
//
// "Pendente" marca que o tour deve abrir sozinho no próximo acesso ao
// painel — Cadastro.tsx liga isso logo depois de criar a conta. Fica no
// localStorage (sempre em try/catch: sem armazenamento, o tour só não abre
// sozinho, e continua acessível pelo botão "Tutorial").
const CHAVE_PENDENTE = 'drenux-tutorial-pendente';

export function marcarTutorialPendente() {
  try {
    localStorage.setItem(CHAVE_PENDENTE, '1');
  } catch {
    // sem armazenamento: o lojista abre pelo botão "Tutorial"
  }
}

export function consumirTutorialPendente(): boolean {
  try {
    const pendente = localStorage.getItem(CHAVE_PENDENTE) === '1';
    if (pendente) localStorage.removeItem(CHAVE_PENDENTE);
    return pendente;
  } catch {
    return false;
  }
}

interface TutorialState {
  aberto: boolean;
  passo: number;
  /** Passo em que o lojista pausou pra fazer a ação destacada (null = não pausado). */
  pausadoEm: number | null;
  abrir: (passo?: number) => void;
  fechar: () => void;
  pausar: () => void;
  retomar: () => void;
  irPara: (passo: number) => void;
}

export const useTutorialStore = create<TutorialState>()(
  persist(
    (set, get) => ({
      aberto: false,
      passo: 0,
      pausadoEm: null,
      abrir: (passo = 0) => set({ aberto: true, passo, pausadoEm: null }),
      fechar: () => set({ aberto: false, pausadoEm: null }),
      pausar: () => set({ aberto: false, pausadoEm: get().passo }),
      retomar: () => set({ aberto: true, passo: get().pausadoEm ?? get().passo, pausadoEm: null }),
      irPara: (passo) => set({ passo }),
    }),
    {
      name: 'drenux-tutorial',
      storage: createJSONStorage(() => sessionStorage),
      partialize: (s) => ({ aberto: s.aberto, passo: s.passo, pausadoEm: s.pausadoEm }),
    }
  )
);

// Logout (inclusive o forçado por 401 em api/client.ts) encerra o tutorial,
// pra ele não reaparecer no meio do roteiro no próximo login.
useAuthStore.subscribe((estado) => {
  if (!estado.token) useTutorialStore.getState().fechar();
});

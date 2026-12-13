import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import { useTutorialStore } from '../../store/tutorialStore';
import { PASSOS_TUTORIAL } from './passosTutorial';

// Tutorial guiado do painel: leva o lojista pelas telas reais, escurece o
// resto e destaca o elemento de cada passo (data-tour="..."), com um cartão
// explicando o que fazer e como. Montado no Dashboard, então continua
// aberto quando a tela troca. Abre sozinho depois do cadastro e pelo botão
// "Tutorial" do cabeçalho.

type Caixa = { top: number; left: number; width: number; height: number };

const FOLGA = 8;
const ESPERA_ALVO_MS = 3500;
const ESPERA_OPCIONAL_MS = 1000;

const VENDER = PASSOS_TUTORIAL.filter((p) => p.parte === 'vender');
const RECURSOS = PASSOS_TUTORIAL.filter((p) => p.parte === 'recursos');

function reduzirMovimento() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function TutorialPainel() {
  const { aberto, passo, pausadoEm, fechar, pausar, retomar, irPara } = useTutorialStore();
  const navigate = useNavigate();
  const location = useLocation();
  // Medida e "não achei" ficam presas ao id do passo: ao trocar de passo
  // elas simplesmente deixam de valer, sem precisar zerar nada.
  const [medida, setMedida] = useState<{ id: string; caixa: Caixa } | null>(null);
  const [semAlvo, setSemAlvo] = useState<string | null>(null);
  const [alturaCartao, setAlturaCartao] = useState(0);
  const [tela, setTela] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }));
  const cartao = useRef<HTMLDivElement>(null);
  const alvoAtual = useRef<{ id: string; seletor: string; el: Element } | null>(null);
  const direcao = useRef<1 | -1>(1);

  const atual = PASSOS_TUTORIAL[passo];
  const caixa = atual && medida?.id === atual.id ? medida.caixa : null;
  const procurando = !!atual?.alvo && !caixa && semAlvo !== atual.id;

  const avancar = useCallback(() => {
    direcao.current = 1;
    if (passo < PASSOS_TUTORIAL.length - 1) irPara(passo + 1);
  }, [passo, irPara]);

  const voltar = useCallback(() => {
    direcao.current = -1;
    if (passo > 0) irPara(passo - 1);
  }, [passo, irPara]);

  // 1) Leva até a tela do passo, se ele tiver uma.
  useEffect(() => {
    if (!aberto || !atual?.rota) return;
    // replace: não empilha telas no histórico (o "voltar" do navegador
    // não fica brigando com o tour).
    if (location.pathname !== atual.rota) navigate(atual.rota, { replace: true });
  }, [aberto, atual, location.pathname, navigate]);

  // 2) Procura o elemento do passo (a tela pode ainda estar carregando dados).
  const medir = useCallback(() => {
    const alvo = alvoAtual.current;
    if (!alvo) return;
    // O React pode ter trocado o nó (refetch, re-render): busca de novo.
    if (!alvo.el.isConnected) {
      const novo = document.querySelector(`[data-tour="${alvo.seletor}"]`);
      if (!novo) return;
      alvo.el = novo;
    }
    const r = alvo.el.getBoundingClientRect();
    setMedida({
      id: alvo.id,
      caixa: { top: r.top - FOLGA, left: r.left - FOLGA, width: r.width + FOLGA * 2, height: r.height + FOLGA * 2 },
    });
  }, []);

  useEffect(() => {
    alvoAtual.current = null;
    if (!aberto || !atual?.alvo) return;
    if (atual.rota && location.pathname !== atual.rota) return;

    const inicio = Date.now();
    let espera = 0;
    const tentar = () => {
      const el = document.querySelector(`[data-tour="${atual.alvo}"]`);
      if (el) {
        alvoAtual.current = { id: atual.id, seletor: atual.alvo!, el };
        const comportamento: ScrollBehavior = reduzirMovimento() ? 'auto' : 'smooth';
        const r = el.getBoundingClientRect();
        // Item do menu: rola a barra de menu (horizontal no celular) até ele.
        if (atual.alvo!.startsWith('menu-')) el.scrollIntoView({ block: 'nearest', inline: 'center', behavior: comportamento });
        // Celular (cartão embaixo) ou alvo alto (cartão vai pro canto): o alvo
        // sobe pro topo da tela. Senão, fica no centro.
        if (window.innerWidth < 640 || r.height > window.innerHeight * 0.5) {
          window.scrollTo({ top: Math.max(0, r.top + window.scrollY - 96), behavior: comportamento });
        } else if (!atual.alvo!.startsWith('menu-')) {
          window.scrollTo({ top: Math.max(0, r.top + window.scrollY - (window.innerHeight - r.height) / 2), behavior: comportamento });
        }
        // Mede depois da rolagem assentar.
        espera = window.setTimeout(medir, reduzirMovimento() ? 0 : 380);
        return;
      }
      // Opcional é item de menu (já carregado): se não está lá, não vai
      // aparecer — pula rápido em vez de esperar a tela carregar.
      if (Date.now() - inicio > (atual.opcional ? ESPERA_OPCIONAL_MS : ESPERA_ALVO_MS)) {
        setSemAlvo(atual.id);
        // Alvo que só existe pra alguns planos: pula o passo.
        if (atual.opcional) {
          // Pula de uma vez os opcionais seguidos que também não existem
          // nessa loja (ex.: Guardados, Estoque e Insumos no plano Start).
          let proximo = passo + direcao.current;
          while (
            proximo >= 0 &&
            proximo < PASSOS_TUTORIAL.length &&
            PASSOS_TUTORIAL[proximo].opcional &&
            !PASSOS_TUTORIAL[proximo].rota &&
            !document.querySelector(`[data-tour="${PASSOS_TUTORIAL[proximo].alvo}"]`)
          ) {
            proximo += direcao.current;
          }
          if (proximo >= 0 && proximo < PASSOS_TUTORIAL.length) irPara(proximo);
        }
        return;
      }
      espera = window.setTimeout(tentar, 100);
    };
    espera = window.setTimeout(tentar, 0);
    return () => window.clearTimeout(espera);
  }, [aberto, atual, location.pathname, passo, irPara, medir]);

  // 2b) Clicar no elemento destacado pausa o tour pra o lojista fazer a
  // ação (o clique segue normal). Aparece "Continuar tutorial" pra voltar
  // no mesmo passo.
  useEffect(() => {
    if (!aberto || !caixa) return;
    const el = alvoAtual.current?.el;
    if (!el) return;
    const aoClicar = () => pausar();
    el.addEventListener('click', aoClicar);
    return () => el.removeEventListener('click', aoClicar);
  }, [aberto, caixa, pausar]);

  // 3) Acompanha rolagem, redimensionamento e mudanças de layout da tela
  // (imagens carregando, listas crescendo): re-mede enquanto o passo está
  // ativo.
  useEffect(() => {
    if (!aberto) return;
    const intervalo = window.setInterval(medir, 300);
    const aoRolar = () => medir();
    const aoRedimensionar = () => {
      setTela({ w: window.innerWidth, h: window.innerHeight });
      medir();
    };
    window.addEventListener('resize', aoRedimensionar);
    window.addEventListener('scroll', aoRolar, true);
    return () => {
      window.clearInterval(intervalo);
      window.removeEventListener('resize', aoRedimensionar);
      window.removeEventListener('scroll', aoRolar, true);
    };
  }, [aberto, medir]);

  // 4) Altura do cartão, pra posicioná-lo perto do destaque sem sair da tela.
  useEffect(() => {
    const c = cartao.current;
    if (!aberto || !c || !('ResizeObserver' in window)) return;
    const ro = new ResizeObserver(([e]) => setAlturaCartao(e.target.getBoundingClientRect().height));
    ro.observe(c);
    return () => ro.disconnect();
  }, [aberto]);

  // 5) Foco no cartão a cada passo (leitor de tela anuncia o título).
  useEffect(() => {
    if (aberto) cartao.current?.focus({ preventScroll: true });
  }, [aberto, passo]);

  // 6) Teclado: Esc fecha, setas navegam.
  useEffect(() => {
    if (!aberto) return;
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') fechar();
      else if (e.key === 'ArrowRight') avancar();
      else if (e.key === 'ArrowLeft') voltar();
    };
    window.addEventListener('keydown', aoTeclar);
    return () => window.removeEventListener('keydown', aoTeclar);
  }, [aberto, fechar, avancar, voltar]);

  if (!aberto && pausadoEm !== null) {
    return (
      <div className="fixed bottom-4 right-4 z-[70] flex items-center gap-1 rounded-full bg-tinta p-1 pl-4 text-fundo shadow-2xl">
        <button type="button" onClick={retomar} className="py-2 text-sm font-semibold">
          Continuar tutorial
        </button>
        <button
          type="button"
          onClick={fechar}
          aria-label="Encerrar tutorial"
          className="flex size-8 items-center justify-center rounded-full transition hover:bg-fundo/15"
        >
          <X className="size-4" />
        </button>
      </div>
    );
  }
  if (!aberto || !atual) return null;

  // Posição do cartão: no desktop, logo abaixo (ou acima) do destaque; no
  // celular, ou sem destaque, ele fica fixo pelas classes de CSS.
  const LARGURA_CARTAO = 400;
  const margem = 16;
  let posCartao: { top: number; left: number } | null = null;
  if (caixa && tela.w >= 640 && alturaCartao > 0 && caixa.height <= tela.h * 0.5) {
    const h = alturaCartao;
    let top: number;
    if (caixa.top + caixa.height + 12 + h + margem <= tela.h) top = caixa.top + caixa.height + 12;
    else if (caixa.top - 12 - h >= margem) top = caixa.top - 12 - h;
    else top = Math.max(margem, tela.h - h - margem);
    const left = Math.min(Math.max(caixa.left, margem), tela.w - LARGURA_CARTAO - margem);
    posCartao = { top, left };
  }

  const primeiro = atual.parte === 'inicio';
  const ultimo = atual.parte === 'fim';
  const grupo = atual.parte === 'vender' ? VENDER : atual.parte === 'recursos' ? RECURSOS : null;
  const posNoGrupo = grupo ? grupo.findIndex((p) => p.id === atual.id) + 1 : 0;
  const progresso = (passo / (PASSOS_TUTORIAL.length - 1)) * 100;
  const suave = !reduzirMovimento();

  function concluir() {
    fechar();
    navigate('/admin');
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-[70] [&>*]:pointer-events-auto" role="presentation">
      {/* Fundo escurecido com "janela" no elemento destacado. Bloqueia
          cliques na tela pra o tour não ser interrompido sem querer. */}
      {caixa ? (
        <div
          aria-hidden
          className={`pointer-events-none fixed rounded-2xl ring-2 ring-acento ${suave ? 'transition-all duration-300' : ''}`}
          style={{
            top: caixa.top,
            left: caixa.left,
            width: caixa.width,
            height: caixa.height,
            boxShadow: '0 0 0 9999px rgba(10, 8, 6, 0.62)',
            // inline: precisa vencer o [&>*]:pointer-events-auto do contêiner
            pointerEvents: 'none',
          }}
        />
      ) : (
        <div aria-hidden className="fixed inset-0 bg-[rgba(10,8,6,0.62)]" />
      )}
      {/* Bloqueia cliques fora do destaque (o tour não é interrompido sem
          querer); o elemento destacado continua clicável. */}
      {caixa ? (
        <>
          <div className="fixed inset-x-0 top-0" style={{ height: Math.max(0, caixa.top) }} />
          <div className="fixed inset-x-0 bottom-0" style={{ top: caixa.top + caixa.height }} />
          <div className="fixed left-0" style={{ top: caixa.top, height: caixa.height, width: Math.max(0, caixa.left) }} />
          <div className="fixed right-0" style={{ top: caixa.top, height: caixa.height, left: caixa.left + caixa.width }} />
        </>
      ) : (
        <div className="fixed inset-0" />
      )}

      <div
        ref={cartao}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tutorial-titulo"
        tabIndex={-1}
        className={`fixed z-[71] flex max-h-[78vh] flex-col overflow-hidden bg-superficie text-tinta shadow-2xl outline-none ${
          posCartao
            ? 'w-[400px] rounded-2xl'
            : caixa
              ? 'inset-x-0 bottom-0 rounded-t-3xl sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[400px] sm:rounded-2xl'
              : 'inset-x-0 bottom-0 rounded-t-3xl sm:inset-auto sm:left-1/2 sm:top-1/2 sm:w-[460px] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl'
        } ${suave ? 'transition-[top,left] duration-300' : ''}`}
        style={posCartao ? { top: posCartao.top, left: posCartao.left } : undefined}
      >
        {/* Progresso geral */}
        <div className="h-1 w-full bg-tinta/10" aria-hidden>
          <div className={`h-full bg-acento ${suave ? 'transition-[width] duration-300' : ''}`} style={{ width: `${progresso}%` }} />
        </div>

        <div className="overflow-y-auto px-5 pb-4 pt-4">
          <div className="flex items-start justify-between gap-3">
            <p className="text-xs font-medium text-tinta-suave">
              {atual.parte === 'vender' && `Comece a vender · passo ${posNoGrupo} de ${VENDER.length}`}
              {atual.parte === 'recursos' && 'Outros recursos'}
              {primeiro && 'Tutorial do painel'}
              {ultimo && 'Fim do tutorial'}
            </p>
            <button
              type="button"
              onClick={fechar}
              aria-label="Fechar tutorial"
              className="-mr-1 -mt-1 flex size-8 shrink-0 items-center justify-center rounded-full text-tinta-suave transition hover:bg-tinta/10 hover:text-tinta"
            >
              <X className="size-4" />
            </button>
          </div>

          <h2 id="tutorial-titulo" className="mt-1 font-display text-xl tracking-wide text-tinta">
            {atual.titulo}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-tinta-suave">{atual.texto}</p>

          {atual.como && atual.como.length > 0 && (
            <div className="mt-3 rounded-xl bg-fundo p-3">
              <p className="text-xs font-semibold text-tinta">Como fazer</p>
              <ol className="mt-1.5 space-y-1.5 text-sm leading-snug text-tinta-suave">
                {atual.como.map((c, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="mt-px flex size-5 shrink-0 items-center justify-center rounded-full bg-acento text-[11px] font-semibold text-texto-claro">
                      {i + 1}
                    </span>
                    <span>{c}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {procurando && <p className="mt-3 text-xs text-tinta-suave" role="status">Abrindo a tela…</p>}

          {ultimo && (
            <Link to="/guia" onClick={fechar} className="mt-3 inline-block text-sm font-medium text-acento hover:underline">
              Abrir o guia completo ↗
            </Link>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-tinta/10 px-5 py-3">
          {primeiro ? (
            <button type="button" onClick={fechar} className="text-sm font-medium text-tinta-suave hover:text-tinta">
              Agora não
            </button>
          ) : (
            <button
              type="button"
              onClick={voltar}
              className="text-sm font-medium text-tinta-suave hover:text-tinta"
            >
              Voltar
            </button>
          )}
          {ultimo ? (
            <button type="button" onClick={concluir} className="btn-neu-primario">
              Concluir
            </button>
          ) : (
            <button type="button" onClick={avancar} className="btn-neu-primario">
              {primeiro ? 'Começar' : atual.id === 'pedidos' ? 'Ver outros recursos' : 'Próximo'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

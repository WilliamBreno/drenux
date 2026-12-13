import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Copy, MapPin } from 'lucide-react';
import '../components/landing/landing.css';
import { ETAPAS_GUIA, type EtapaGuia } from '../components/guia/conteudo';

// Guia de início (/guia, pública): tutorial em etapas do que a loja
// precisa pra funcionar + recursos importantes. Uma etapa por vez, com
// "marcar como feito" guardado no navegador (conveniência por visitante:
// localStorage, sempre em try/catch — sem ele o guia funciona igual) e
// link direto por etapa (/guia#mercado-pago).
const CHAVE_FEITAS = 'drenux-guia-feitas';
const LINK_CADASTRO = 'https://www.drenux.com.br/cadastro';

function lerFeitas(): string[] {
  try {
    const bruto = localStorage.getItem(CHAVE_FEITAS);
    const lista = bruto ? JSON.parse(bruto) : [];
    return Array.isArray(lista) ? lista.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function salvarFeitas(lista: string[]) {
  try {
    localStorage.setItem(CHAVE_FEITAS, JSON.stringify(lista));
  } catch {
    // sem armazenamento (aba anônima, bloqueado): só não lembra o progresso
  }
}

function indicePeloHash(): number {
  const id = window.location.hash.replace('#', '');
  const i = ETAPAS_GUIA.findIndex((e) => e.id === id);
  return i === -1 ? 0 : i;
}

export function Guia() {
  const [atual, setAtual] = useState(indicePeloHash);
  const [feitas, setFeitas] = useState<string[]>(lerFeitas);
  const [copia, setCopia] = useState<'ok' | 'erro' | null>(null);
  const conteudo = useRef<HTMLDivElement>(null);
  const etapa = ETAPAS_GUIA[atual];

  const essenciais = useMemo(() => ETAPAS_GUIA.filter((e) => e.grupo === 'essencial'), []);
  const recursos = useMemo(() => ETAPAS_GUIA.filter((e) => e.grupo === 'recurso'), []);
  const feitasEssenciais = essenciais.filter((e) => feitas.includes(e.id)).length;

  useEffect(() => {
    const anterior = document.title;
    document.title = 'Guia de início · Drenux';
    const aoMudarHash = () => {
      setAtual(indicePeloHash());
      window.requestAnimationFrame(() => conteudo.current?.scrollIntoView({ block: 'start' }));
    };
    window.addEventListener('hashchange', aoMudarHash);
    // Link direto pra uma etapa (/guia#pedidos): leva até o conteúdo, que no
    // celular fica abaixo da lista de etapas.
    // Espera o próximo quadro: rolando no mesmo instante, o navegador
    // restaura a posição da página por cima.
    let quadro = 0;
    if (ETAPAS_GUIA.some((e) => `#${e.id}` === window.location.hash)) {
      quadro = window.requestAnimationFrame(() => conteudo.current?.scrollIntoView({ block: 'start' }));
    }
    return () => {
      document.title = anterior;
      window.removeEventListener('hashchange', aoMudarHash);
      window.cancelAnimationFrame(quadro);
    };
  }, []);

  function irPara(i: number, rolar = true) {
    setAtual(i);
    window.history.replaceState(null, '', `#${ETAPAS_GUIA[i].id}`);
    // Leva até o começo da etapa nova: sempre no celular (o conteúdo fica
    // abaixo da lista) e no desktop quando a pessoa já rolou além dele
    // (ex.: clicou em "Próxima" no fim de uma etapa longa).
    const el = conteudo.current;
    if (rolar && el && (window.matchMedia('(max-width: 1023px)').matches || el.getBoundingClientRect().top < 0)) {
      const suave = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({ behavior: suave ? 'smooth' : 'auto', block: 'start' });
    }
    // Foco no título da etapa pra leitor de tela anunciar a troca.
    window.requestAnimationFrame(() => document.getElementById('titulo-etapa')?.focus({ preventScroll: true }));
  }

  function alternarFeita(id: string) {
    setFeitas((lista) => {
      const nova = lista.includes(id) ? lista.filter((x) => x !== id) : [...lista, id];
      salvarFeitas(nova);
      return nova;
    });
  }

  async function copiarLinkCadastro() {
    try {
      await navigator.clipboard.writeText(LINK_CADASTRO);
      setCopia('ok');
      window.setTimeout(() => setCopia(null), 2200);
    } catch {
      setCopia('erro');
    }
  }

  return (
    <div className="drx-l min-h-[100svh]">
      {/* Barra superior */}
      <header className="sticky top-0 z-40 bg-[var(--l-preto)] text-[var(--l-papel)]">
        <div className="l-margem flex h-16 items-center justify-between gap-4">
          <Link to="/" className="text-[20px] font-medium tracking-[0.18em] text-[var(--l-ouro)]" aria-label="Drenux, página inicial">
            DRENUX
          </Link>
          <div className="flex items-center gap-5">
            <Link to="/login" className="l-link text-[15px]">
              Entrar
            </Link>
            <Link to="/cadastro" className="l-botao l-botao--ouro !min-h-[40px] !px-4 !text-[15px]">
              Criar loja grátis
            </Link>
          </div>
        </div>
      </header>

      {/* Abertura */}
      <section className="l-margem bg-[var(--l-preto)] pb-12 pt-10 text-[var(--l-papel)] md:pb-16 md:pt-14">
        <Link to="/" className="l-link text-[15px]">
          Voltar para o site
        </Link>
        <h1 className="mt-6 max-w-[14ch] text-[clamp(2.75rem,8vw,6rem)] font-medium leading-[0.92] tracking-[-0.045em]">
          Guia de início
        </h1>
        <p className="mt-5 max-w-[48ch] text-[length:var(--l-destaque)] leading-snug">
          Do cadastro ao primeiro pedido: o que sua loja precisa pra funcionar, onde clicar no painel e os recursos que
          valem a pena conhecer.
        </p>
        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
          <div className="flex items-center gap-3">
            <span className="text-[16px]">
              {feitasEssenciais} de {essenciais.length} etapas essenciais feitas
            </span>
            <span className="block h-2 w-40 bg-white/20" aria-hidden>
              <span
                className="block h-full bg-[var(--l-ouro)] transition-[width] duration-300"
                style={{ width: `${(feitasEssenciais / essenciais.length) * 100}%` }}
              />
            </span>
          </div>
        </div>
      </section>

      {/* Lista de etapas + etapa aberta */}
      <section className="bg-[var(--l-papel)] text-[var(--l-tinta)]">
        <div className="l-margem mx-auto grid max-w-[1400px] gap-10 py-10 lg:grid-cols-[320px_1fr] lg:gap-14 lg:py-14">
          <nav aria-label="Etapas do guia" className="lg:sticky lg:top-24 lg:self-start">
            <ListaEtapas
              titulo="Pra sua loja funcionar"
              etapas={essenciais}
              atualId={etapa.id}
              feitas={feitas}
              aoEscolher={(id) => irPara(ETAPAS_GUIA.findIndex((e) => e.id === id))}
              numerada
            />
            <ListaEtapas
              titulo="Recursos importantes"
              etapas={recursos}
              atualId={etapa.id}
              feitas={feitas}
              aoEscolher={(id) => irPara(ETAPAS_GUIA.findIndex((e) => e.id === id))}
            />
          </nav>

          <div ref={conteudo} className="scroll-mt-20">
            <ConteudoEtapa
              key={etapa.id}
              etapa={etapa}
              feita={feitas.includes(etapa.id)}
              aoAlternarFeita={() => alternarFeita(etapa.id)}
              aoCopiarCadastro={copiarLinkCadastro}
              copia={copia}
            />

            <div className="mt-10 flex items-center justify-between gap-4">
              {atual > 0 ? (
                <button
                  type="button"
                  onClick={() => irPara(atual - 1)}
                  className="flex items-center gap-2 text-[16px] font-medium transition-opacity hover:opacity-70"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden /> {ETAPAS_GUIA[atual - 1].titulo}
                </button>
              ) : (
                <span />
              )}
              {atual < ETAPAS_GUIA.length - 1 && (
                <button type="button" onClick={() => irPara(atual + 1)} className="l-botao">
                  Próxima: {ETAPAS_GUIA[atual + 1].titulo} <ArrowRight className="h-4 w-4" aria-hidden />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <footer className="l-margem flex flex-col gap-4 bg-[var(--l-preto)] py-12 text-[var(--l-papel)] sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-[44ch] text-[17px]">Pronto pra começar? O plano Start é grátis e não pede cartão.</p>
        <Link to="/cadastro" className="l-botao l-botao--ouro">
          Criar loja grátis
        </Link>
      </footer>
    </div>
  );
}

function ListaEtapas({
  titulo,
  etapas,
  atualId,
  feitas,
  aoEscolher,
  numerada = false,
}: {
  titulo: string;
  etapas: EtapaGuia[];
  atualId: string;
  feitas: string[];
  aoEscolher: (id: string) => void;
  numerada?: boolean;
}) {
  const Lista = numerada ? 'ol' : 'ul';
  return (
    <div className="mb-8">
      <h2 className="mb-3 text-[15px] font-semibold">{titulo}</h2>
      <Lista className="space-y-1.5">
        {etapas.map((e, i) => {
          const sel = e.id === atualId;
          const feita = feitas.includes(e.id);
          return (
            <li key={e.id}>
              <button
                type="button"
                onClick={() => aoEscolher(e.id)}
                aria-current={sel ? 'step' : undefined}
                className={`flex w-full items-center gap-3 px-3.5 py-3 text-left text-[16px] transition-colors duration-200 ${
                  sel ? 'bg-[var(--l-tinta)] text-[var(--l-papel)]' : 'bg-[#ececec] hover:bg-[#e0e0e0]'
                }`}
              >
                <span
                  aria-hidden
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold ${
                    feita
                      ? 'bg-[#14663d] text-white'
                      : sel
                        ? 'bg-[var(--l-ouro)] text-[var(--l-tinta)]'
                        : 'bg-white text-[var(--l-tinta)]'
                  }`}
                >
                  {feita ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : numerada ? i + 1 : <e.icone className="h-3.5 w-3.5" />}
                </span>
                <span className="min-w-0 flex-1 leading-snug">
                  {e.titulo}
                  {feita && <span className="sr-only"> (feita)</span>}
                </span>
              </button>
            </li>
          );
        })}
      </Lista>
    </div>
  );
}

function ConteudoEtapa({
  etapa,
  feita,
  aoAlternarFeita,
  aoCopiarCadastro,
  copia,
}: {
  etapa: EtapaGuia;
  feita: boolean;
  aoAlternarFeita: () => void;
  aoCopiarCadastro: () => void;
  copia: 'ok' | 'erro' | null;
}) {
  const copiado = copia === 'ok';
  return (
    <article className="l-troca">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[15px]">
        <span className="flex items-center gap-2 font-medium">
          <etapa.icone className="h-[18px] w-[18px]" aria-hidden />
          {etapa.grupo === 'essencial' ? 'Essencial' : 'Recurso'}
        </span>
        {etapa.plano && <span className="bg-[var(--l-amarelo)] px-2.5 py-0.5 font-medium">{etapa.plano}</span>}
      </div>
      <h2 id="titulo-etapa" tabIndex={-1} className="mt-3 max-w-[20ch] outline-none text-[clamp(2.25rem,4.4vw,3.75rem)] font-medium leading-[0.95] tracking-[-0.04em]">
        {etapa.titulo}
      </h2>
      <p className="mt-5 max-w-[60ch] text-[length:var(--l-destaque)] leading-snug">{etapa.porque}</p>

      <div className={`mt-10 grid gap-10 ${etapa.visual ? 'xl:grid-cols-[1fr_380px]' : ''}`}>
        <div className="min-w-0 space-y-8">
          {etapa.onde && (
            <p className="flex items-start gap-2.5 bg-[var(--l-oceano-claro)] px-4 py-3 text-[16px]">
              <MapPin className="mt-0.5 h-[18px] w-[18px] shrink-0" aria-hidden />
              <span>
                <span className="font-semibold">Onde fica: </span>
                {etapa.onde}
              </span>
            </p>
          )}

          {etapa.precisa && etapa.precisa.length > 0 && (
            <div>
              <h3 className="text-[19px] font-semibold">O que ter em mãos</h3>
              <ul className="mt-3 space-y-1.5 text-[17px]">
                {etapa.precisa.map((p) => (
                  <li key={p} className="flex gap-3">
                    <span aria-hidden className="mt-[0.6em] h-2 w-2 shrink-0 bg-[var(--l-tinta)]" />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <h3 className="text-[19px] font-semibold">Passo a passo</h3>
            <ol className="mt-3 space-y-3 text-[17px] leading-relaxed">
              {etapa.passos.map((p, i) => (
                <li key={i} className="flex gap-3.5">
                  <span
                    aria-hidden
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--l-tinta)] text-[14px] font-semibold text-[var(--l-papel)]"
                  >
                    {i + 1}
                  </span>
                  <span className="pt-0.5">{p}</span>
                </li>
              ))}
            </ol>
          </div>

          {etapa.id === 'cadastro' && (
            <div className="bg-[var(--l-hortela)] p-5">
              <p className="text-[16px] font-semibold">Link de cadastro</p>
              <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center">
                <code className="break-all bg-white px-3 py-2 text-[15px]">{LINK_CADASTRO.replace('https://', '')}</code>
                <div className="flex gap-3">
                  <button type="button" onClick={aoCopiarCadastro} className="l-botao !min-h-[44px] !px-4 !text-[15px]">
                    {copiado ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
                    {copiado ? 'Copiado' : 'Copiar link'}
                  </button>
                  <Link to="/cadastro" className="l-botao l-botao--ouro !min-h-[44px] !px-4 !text-[15px]">
                    Abrir cadastro
                  </Link>
                </div>
              </div>
              <p className="mt-2 text-[15px]" role="status">
                {copia === 'ok'
                  ? 'Link copiado. É só colar onde quiser.'
                  : copia === 'erro'
                    ? 'Não consegui copiar. Selecione o link acima e copie.'
                    : ''}
              </p>
            </div>
          )}

          {etapa.dica && (
            <div className="border-l-4 border-[var(--l-ouro)] bg-[#f3efe6] px-5 py-4 text-[16px] leading-relaxed">
              <span className="font-semibold">Dica: </span>
              {etapa.dica}
            </div>
          )}

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            {etapa.acao && (
              <Link to={etapa.acao.para} className="l-botao">
                {etapa.acao.rotulo} <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            )}
            <label className="flex cursor-pointer items-center gap-3 text-[16px]">
              <input
                type="checkbox"
                checked={feita}
                onChange={aoAlternarFeita}
                className="h-5 w-5 accent-[#14663d]"
              />
              Marcar esta etapa como feita
            </label>
          </div>
        </div>

        {etapa.visual && (
          <div className="flex justify-center xl:justify-end">
            <div className="w-full max-w-[380px]">{etapa.visual}</div>
          </div>
        )}
      </div>
    </article>
  );
}

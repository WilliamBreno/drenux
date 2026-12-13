import type { ReactNode } from 'react';
import {
  BarChart3,
  ClipboardList,
  CreditCard,
  Package,
  QrCode,
  Settings,
  Ticket,
  Truck,
  UserPlus,
  Wallet,
  Warehouse,
  type LucideIcon,
} from 'lucide-react';
import { PLANOS } from '../../lib/planos';
import { LOJAS_EXEMPLO, brl } from '../landing/dados';
import { CardapioFragmento } from '../landing/CardapioFragmento';
import { Pix, Quadro, WhatsApp } from '../landing/EtapasFragmentos';

// Conteúdo do Guia de início (/guia). Tudo aqui descreve o que o sistema
// faz HOJE, com os rótulos exatos das telas (Cadastro.tsx,
// Configuracoes.tsx, Pedidos.tsx, ProdutoFormFields.tsx...) — se mudar um
// rótulo ou uma regra de plano lá, atualize aqui também.

export interface EtapaGuia {
  id: string;
  grupo: 'essencial' | 'recurso';
  icone: LucideIcon;
  titulo: string;
  porque: string;
  plano?: string;
  onde?: string;
  precisa?: string[];
  passos: ReactNode[];
  dica?: ReactNode;
  acao?: { rotulo: string; para: string };
  visual?: ReactNode;
}

// Números dos planos lidos de lib/planos.ts (mesma fonte da página de
// planos e do Meu Plano), pra o guia não ficar com valor desatualizado.
const plano = (id: string) => PLANOS.find((p) => p.id === id)!;
const pct = (taxa: number) => `${(taxa * 100).toFixed(2).replace(/\.?0+$/, '').replace('.', ',')}%`;
const basic = plano('basic');
const pro = plano('pro');
const scale = plano('scale');

const b = (texto: string) => <strong className="font-semibold">{texto}</strong>;

const lojaExemplo = LOJAS_EXEMPLO.find((l) => l.tema === 'carvao') ?? LOJAS_EXEMPLO[0];

export const ETAPAS_GUIA: EtapaGuia[] = [
  {
    id: 'cadastro',
    grupo: 'essencial',
    icone: UserPlus,
    titulo: 'Crie sua conta',
    porque: 'Leva um minuto e é grátis: o plano Start não tem mensalidade e não pede cartão.',
    onde: 'drenux.com.br/cadastro',
    precisa: ['Seu nome', 'O nome da loja', 'Um e-mail e uma senha'],
    passos: [
      <>Abra o link de cadastro (logo abaixo) e preencha {b('Seu nome')}, {b('Nome da loja')}, {b('Email')} e {b('Senha')}.</>,
      <>
        Em {b('O que sua loja vende principalmente?')}, escolha {b('Comida e bebida')} (cardápio com abas) ou{' '}
        {b('Outros produtos')} (catálogo em grade, com filtro por tamanho e cor). Dá pra trocar depois em Configurações.
      </>,
      <>
        Confirme. Você entra direto no painel, já com duas categorias de exemplo (Salgados e Doces, ou Mais vendidos e
        Novidades) pra editar.
      </>,
    ],
  },
  {
    id: 'mercado-pago',
    grupo: 'essencial',
    icone: Wallet,
    titulo: 'Conecte o Mercado Pago',
    plano: 'Obrigatório em todos os planos',
    porque:
      'É por ele que o cliente paga, no Pix ou no cartão, e o dinheiro cai direto na sua conta. Sem essa conexão o cardápio abre, mas o cliente não consegue finalizar o pedido.',
    onde: 'Painel → Configurações → Pagamento',
    precisa: ['Uma conta no Mercado Pago (se ainda não tiver, dá pra criar na hora, no site deles)'],
    passos: [
      <>Abra {b('Configurações')} no menu do painel.</>,
      <>No bloco Pagamento, toque em {b('Conectar conta de pagamento')}.</>,
      <>Você vai para o site do Mercado Pago: entre na sua conta e autorize a Drenux.</>,
      <>
        Ao voltar, o status muda para {b('Conta conectada')} e o aviso de “pagamento não configurado” some do topo do
        painel.
      </>,
    ],
    dica: (
      <>
        No Start a Drenux não cobra comissão: você paga só a tarifa do próprio Mercado Pago. Nos outros planos, a taxa da
        Drenux sai sozinha de cada pedido pago, sem boleto nem cobrança à parte.
      </>
    ),
    acao: { rotulo: 'Abrir Configurações', para: '/admin/configuracoes' },
    visual: <Pix />,
  },
  {
    id: 'configurar-loja',
    grupo: 'essencial',
    icone: Settings,
    titulo: 'Configure a loja',
    porque: 'Logo, WhatsApp, horário e entrega: é o que o cliente vê e o que define como cada pedido chega até você.',
    onde: 'Painel → Configurações',
    precisa: [
      'A logo da loja (imagem)',
      'O número de WhatsApp que vai receber os avisos de pedido',
      'Horário de funcionamento',
      'O endereço da loja, se for cobrar entrega pela distância',
    ],
    passos: [
      <>Envie a {b('Logo da loja')} e, se quiser, fotos em {b('Banner do cardápio (carrossel)')}.</>,
      <>Em {b('WhatsApp pra receber avisos de pedido')}, coloque o número que vai receber cada pedido.</>,
      <>
        Em {b('Modo de pedido')}, escolha {b('Entrega imediata')} ou {b('Retirada agendada')} (com antecedência mínima
        em horas) e preencha {b('Abre')} e {b('Fecha')}.
      </>,
      <>
        Em {b('Modos de recebimento')}, marque {b('Retirada no local')} e/ou {b('Entrega em domicílio')}. Pra entrega,
        escolha a taxa: {b('Taxa fixa')}, {b('Por quilometragem')} ou {b('A combinar')}.
      </>,
      <>
        Por quilometragem: preencha o {b('Endereço de origem')}, a {b('Taxa base (R$)')} e o {b('Valor por km (R$)')}.
        O frete é a taxa base mais a distância (em linha reta até o cliente) vezes o valor por km, e o cliente já vê o
        valor no carrinho.
      </>,
      <>
        Se quiser, defina um {b('Pedido mínimo (R$)')} e escolha o {b('Tema')} (as cores do cardápio). Toque em{' '}
        {b('Salvar')}.
      </>,
    ],
    dica: (
      <>
        Num dia corrido, use {b('Pausar produção')} pra parar de receber pedidos por um tempo, com um aviso pro cliente,
        sem mexer no horário.
      </>
    ),
    acao: { rotulo: 'Abrir Configurações', para: '/admin/configuracoes' },
  },
  {
    id: 'cardapio',
    grupo: 'essencial',
    icone: Package,
    titulo: 'Monte o cardápio',
    plano: 'Start: até 30 produtos',
    porque: 'As categorias viram as abas do cardápio, e cada produto tem foto, descrição e preço.',
    onde: 'Painel → Categorias e Produtos',
    precisa: ['Fotos dos produtos', 'Nome, descrição curta e preço de cada um'],
    passos: [
      <>
        Em {b('Categorias')}, ajuste as categorias de exemplo ou crie as suas (ex.: Lanches, Bebidas, Sobremesas). Loja
        de outros produtos também pode criar subcategorias (tamanho) e grupos (cor).
      </>,
      <>
        Em {b('Produtos')}, toque em {b('+ Novo produto')}, preencha {b('Nome do produto')}, {b('Descrição')},{' '}
        {b('Preço')} e {b('Categoria')}, e envie as fotos.
      </>,
      <>
        Tem tamanhos ou sabores? Adicione variações: cada uma pode somar um valor ao preço ou ter preço próprio, e você
        decide se o valor extra aparece pro cliente.
      </>,
      <>
        Quer controlar quantidade? Preencha {b('Quantidade em estoque')} e {b('Alerta quando restar')}: quando zera, o
        produto sai do cardápio sozinho e você recebe um aviso no WhatsApp.
      </>,
      <>Loja de outros produtos tem {b('Cadastro em massa')}, pra cadastrar vários produtos em sequência.</>,
    ],
    dica: <>Toque em {b('Ver cardápio público')} (ou catálogo), no topo do painel, pra conferir como o cliente vê.</>,
    acao: { rotulo: 'Abrir Produtos', para: '/admin/produtos' },
    visual: <CardapioFragmento loja={lojaExemplo} />,
  },
  {
    id: 'divulgar',
    grupo: 'essencial',
    icone: QrCode,
    titulo: 'Divulgue o link e o QR code',
    porque: 'O cliente pede pelo link da sua loja, sem baixar aplicativo nenhum.',
    onde: 'Painel → Configurações, no fim da página',
    passos: [
      <>
        No fim de Configurações, copie o {b('Link do cardápio')} (ou do catálogo), no formato drenux.com.br/nome-da-sua-loja.
      </>,
      <>Coloque o link na bio do Instagram, nos status e na mensagem automática do WhatsApp Business.</>,
      <>
        Toque em {b('Baixar imagem (PNG)')} pra salvar o QR code e imprimir na mesa, no balcão, na embalagem ou em
        panfletos.
      </>,
      <>Abra o link no seu celular pra ver o cardápio do jeito que o cliente vê.</>,
    ],
    dica: <>O mesmo link fica no topo do painel, em {b('Ver cardápio público')} (ou catálogo).</>,
    acao: { rotulo: 'Abrir Configurações', para: '/admin/configuracoes' },
  },
  {
    id: 'pedidos',
    grupo: 'essencial',
    icone: ClipboardList,
    titulo: 'Receba e prepare os pedidos',
    porque: 'Cada pedido pago aparece no painel e você acompanha do preparo até a entrega.',
    onde: 'Painel → Pedidos',
    passos: [
      <>Quando o pagamento é aprovado, o pedido entra como pago na etapa {b('A preparar')} e você recebe o aviso.</>,
      <>
        Use a visão {b('Quadro')} pra ver os pedidos por etapa: A preparar, Preparando, Saiu para entrega (ou Pronto pra
        retirada) e Entregue. O botão {b('Avançar')} leva o pedido pra próxima etapa.
      </>,
      <>
        Pra imprimir a comanda, ligue uma impressora térmica Bluetooth em {b('Conectar impressora')} e use{' '}
        {b('Imprimir comanda')}. Funciona no Chrome ou Edge do computador e do Android; no iPhone o navegador não
        permite Bluetooth.
      </>,
      <>
        Pedido de entrega: toque em {b('Gerar link')} e mande pro entregador. Ele abre o mapa com o destino e confirma a
        entrega com o código que o cliente recebeu.
      </>,
    ],
    dica: (
      <>
        Do Basic em diante, o cliente recebe no WhatsApp a confirmação do pagamento e o aviso de que o pedido saiu pra
        entrega.
      </>
    ),
    acao: { rotulo: 'Abrir Pedidos', para: '/admin/pedidos' },
    visual: <Quadro />,
  },

  {
    id: 'planos',
    grupo: 'recurso',
    icone: CreditCard,
    titulo: 'Planos e limites',
    porque: 'Comece no Start e mude quando precisar, direto no painel, sem multa e sem fidelidade.',
    onde: 'Painel → Meu Plano',
    passos: [
      <>
        {b('Start (grátis):')} sem mensalidade e sem comissão da Drenux. Até 30 produtos cadastrados e 30 pedidos por mês (a cota de
        pedidos renova todo mês).
      </>,
      <>
        Passou de 30 pedidos no mês? Você recebe um aviso e tem 3 dias pra ativar o Basic. Depois disso, novos pedidos
        ficam parados até você ativar ou até o mês virar.
      </>,
      <>
        {b('Basic:')} sem mensalidade, produtos e pedidos ilimitados e avisos automáticos pro cliente no WhatsApp. Taxa de{' '}
        {pct(basic.faixas[0].taxa)} a {pct(basic.faixas[basic.faixas.length - 1].taxa)} por pedido, menor conforme o
        faturamento do mês cresce.
      </>,
      <>
        {b(`Pro (${brl(pro.mensal)}/mês):`)} tudo do Basic, mais rastreamento da entrega no mapa e relatório de estoque.
        Taxa a partir de {pct(pro.faixas[pro.faixas.length - 1].taxa)}.
      </>,
      <>
        {b(`Scale (${brl(scale.mensal)}/mês):`)} tudo do Pro, mais estoque completo, insumos e ficha técnica. Taxa de{' '}
        {pct(scale.faixas[0].taxa)}.
      </>,
      <>
        Entre Start e Basic a troca é na hora. Pra Pro e Scale você passa pelo pagamento com cartão, e descer de um plano
        pago vale a partir da próxima renovação.
      </>,
    ],
    dica: <>A calculadora da página inicial mostra quanto cada plano custaria com o seu faturamento.</>,
    acao: { rotulo: 'Abrir Meu Plano', para: '/admin/meu-plano' },
  },
  {
    id: 'vender-mais',
    grupo: 'recurso',
    icone: Ticket,
    titulo: 'Cupons, combos e sugestão no carrinho',
    porque: 'Três jeitos de aumentar o valor de cada pedido.',
    onde: 'Painel → Cupons, Combos e Sugestão Inteligente',
    passos: [
      <>{b('Cupons:')} crie um código de desconto e divulgue. O cliente aplica no carrinho.</>,
      <>
        {b('Combos')} (chamados de Kits em loja de outros produtos): junte produtos com um preço único. O cliente escolhe
        a variação de cada item, como se comprasse separado.
      </>,
      <>
        {b('Sugestão Inteligente:')} ligue um produto a outro (ex.: hambúrguer → batata), com desconto opcional. A
        sugestão aparece quando o cliente revisa o carrinho.
      </>,
      <>
        A Sugestão Inteligente é um recurso pago à parte, com 1 vínculo grátis pra testar. Pra aparecer no cardápio, ligue
        a opção {b('Sugestão Inteligente')} em Configurações.
      </>,
    ],
    acao: { rotulo: 'Abrir Cupons', para: '/admin/cupons' },
  },
  {
    id: 'entrega',
    grupo: 'recurso',
    icone: Truck,
    titulo: 'Entrega, rastreamento e avisos',
    plano: 'Rastreamento: Pro e Scale',
    porque: 'O cliente fica sabendo de cada passo do pedido sem precisar te chamar no WhatsApp.',
    passos: [
      <>
        Do Basic em diante, o cliente recebe automaticamente no WhatsApp a confirmação do pagamento e o aviso de “saiu
        para entrega”.
      </>,
      <>
        No Pro e no Scale, essa mensagem leva um link de rastreamento: o entregador compartilha a localização e o cliente
        acompanha no mapa.
      </>,
      <>
        {b('Guardar e entregar depois')} (ative em Configurações): o cliente compra agora e pede a entrega mais tarde. As
        solicitações aparecem no menu {b('Guardados')}.
      </>,
    ],
    visual: <WhatsApp />,
  },
  {
    id: 'estoque',
    grupo: 'recurso',
    icone: Warehouse,
    titulo: 'Estoque e insumos',
    plano: 'Pro: relatório · Scale: completo',
    porque: 'Saber o que está acabando, quanto custa cada produto e o que comprar.',
    onde: 'Painel → Estoque e Insumos',
    passos: [
      <>
        Em qualquer plano, produto com estoque preenchido sai do cardápio sozinho quando zera, e você recebe aviso no
        WhatsApp.
      </>,
      <>{b('Pro:')} relatório de estoque com o que está esgotado ou acabando.</>,
      <>{b('Scale:')} repor e ajustar com histórico de cada movimentação.</>,
      <>
        {b('Scale:')} cadastre insumos (ex.: carne comprada em kg e usada em gramas) e a ficha técnica de cada produto. O
        custo (CMV) e a margem saem calculados, e cada venda dá baixa nos insumos.
      </>,
      <>
        {b('Scale:')} importe a nota fiscal (XML da NF-e) pra dar entrada nos insumos e veja a lista de compras do que
        está abaixo do mínimo.
      </>,
    ],
    acao: { rotulo: 'Abrir Estoque', para: '/admin/estoque' },
  },
  {
    id: 'relatorios',
    grupo: 'recurso',
    icone: BarChart3,
    titulo: 'Números e relatórios',
    porque: 'Decidir com base no que vende, quando vende e para quem.',
    onde: 'Painel → Início',
    passos: [
      <>Pedidos e faturamento dos últimos 7 dias e os produtos mais vendidos nos últimos 30.</>,
      <>Clientes mais fiéis e maiores clientes: toque num nome pra ver o histórico de pedidos dele.</>,
      <>Tipo de entrega e forma de pagamento mais usados.</>,
      <>
        Relatório por dia, semana ou mês, com faturamento, pedidos, ticket médio e mais vendidos, que você manda pelo
        WhatsApp com um toque.
      </>,
    ],
    acao: { rotulo: 'Abrir Início', para: '/admin' },
  },
];

import type { ReactNode } from 'react';

// Roteiro do tutorial guiado do painel (TutorialPainel.tsx). Cada passo
// pode levar a uma tela (`rota`) e destacar um elemento marcado com
// data-tour="<alvo>" nessa tela. Os textos usam os rótulos reais das telas
// (Configuracoes.tsx, Produtos.tsx, Pedidos.tsx...): se um rótulo mudar lá,
// atualize aqui também.
//
// `opcional`: o alvo só existe pra alguns planos/lojas (ex.: Estoque só no
// Pro/Scale). Se ele não estiver na tela, o passo é pulado.

export interface PassoTutorial {
  id: string;
  parte: 'inicio' | 'vender' | 'recursos' | 'fim';
  titulo: string;
  texto: ReactNode;
  como?: ReactNode[];
  rota?: string;
  alvo?: string;
  opcional?: boolean;
}

const b = (t: string) => <strong className="font-semibold text-tinta">{t}</strong>;

export const PASSOS_TUTORIAL: PassoTutorial[] = [
  {
    id: 'boas-vindas',
    parte: 'inicio',
    titulo: 'Boas-vindas à Drenux!',
    texto: (
      <>
        Sua loja já foi criada. Vou te mostrar, tela por tela, o que fazer pra ela começar a vender e onde fica cada
        coisa. Depois a gente passa rapidinho pelos outros recursos. Dá pra sair quando quiser e voltar pelo botão{' '}
        {b('Tutorial')}, no topo do painel.
      </>
    ),
  },
  {
    id: 'pagamento',
    parte: 'vender',
    rota: '/admin/configuracoes',
    alvo: 'pagamento',
    titulo: 'Conecte o Mercado Pago',
    texto: (
      <>
        O passo mais importante: é por aqui que o cliente paga, no Pix ou no cartão, e o dinheiro cai na sua conta. Sem
        isso, o cliente vê o cardápio mas não consegue finalizar o pedido.
      </>
    ),
    como: [
      <>Toque em {b('Conectar conta de pagamento')}.</>,
      <>Entre na sua conta do Mercado Pago (ou crie uma na hora) e autorize a Drenux.</>,
      <>Ao voltar, aparece {b('Conta conectada')}. No plano Start a Drenux não cobra comissão.</>,
    ],
  },
  {
    id: 'logo',
    parte: 'vender',
    rota: '/admin/configuracoes',
    alvo: 'logo',
    titulo: 'Coloque a logo e as fotos',
    texto: (
      <>
        A logo aparece no topo do cardápio. Logo abaixo dela fica o {b('Banner do cardápio (carrossel)')}: bom pra
        promoções e pros pratos que mais vendem.
      </>
    ),
    como: [
      <>Toque em {b('Enviar logo')} e escolha a imagem.</>,
      <>No banner, use {b('+ Adicionar foto')} pra quantas fotos quiser.</>,
    ],
  },
  {
    id: 'whatsapp',
    parte: 'vender',
    rota: '/admin/configuracoes',
    alvo: 'whatsapp',
    titulo: 'WhatsApp dos avisos',
    texto: <>Cada pedido pago chega como mensagem nesse número, com os itens e o total.</>,
    como: [<>Digite com DDI e DDD, só números. Exemplo: 5579999999999.</>],
  },
  {
    id: 'modo-pedido',
    parte: 'vender',
    rota: '/admin/configuracoes',
    alvo: 'modo-pedido',
    titulo: 'Como e quando você atende',
    texto: <>Aqui você define se prepara na hora ou trabalha com encomenda, e o horário de funcionamento.</>,
    como: [
      <>{b('Entrega imediata')}: pra quem prepara na hora. {b('Retirada agendada')}: pra encomendas, com antecedência mínima em horas.</>,
      <>Preencha {b('Abre')} e {b('Fecha')}: fora desse horário, o cardápio não aceita pedidos.</>,
      <>Dia corrido? {b('Pausar produção')} para os pedidos por um tempo, com um aviso pro cliente.</>,
    ],
  },
  {
    id: 'recebimento',
    parte: 'vender',
    rota: '/admin/configuracoes',
    alvo: 'recebimento',
    titulo: 'Retirada e entrega',
    texto: <>Escolha como o cliente recebe o pedido e quanto ele paga de entrega.</>,
    como: [
      <>Marque {b('Retirada no local')} e/ou {b('Entrega em domicílio')}.</>,
      <>
        Na entrega, escolha {b('Taxa fixa')}, {b('Por quilometragem')} ou {b('A combinar')}.
      </>,
      <>
        Por quilometragem, preencha o {b('Endereço de origem')}, a {b('Taxa base (R$)')} e o {b('Valor por km (R$)')}: o
        cliente já vê o frete calculado no carrinho.
      </>,
    ],
  },
  {
    id: 'salvar',
    parte: 'vender',
    rota: '/admin/configuracoes',
    alvo: 'salvar',
    titulo: 'Salve as configurações',
    texto: (
      <>
        Logo, banner, WhatsApp, horários, entrega, pedido mínimo e tema só passam a valer depois de tocar em{' '}
        {b('Salvar')}. Aproveite pra escolher o {b('Tema')}, as cores do seu cardápio, logo acima deste botão.
      </>
    ),
  },
  {
    id: 'categorias',
    parte: 'vender',
    rota: '/admin/categorias',
    alvo: 'nova-categoria',
    titulo: 'Organize as categorias',
    texto: (
      <>
        As categorias viram as abas do cardápio. Já criamos duas de exemplo: renomeie ou crie as suas (ex.: Lanches,
        Bebidas, Sobremesas).
      </>
    ),
    como: [<>Toque em {b('+ Nova categoria')}, dê um nome e salve.</>],
  },
  {
    id: 'produtos',
    parte: 'vender',
    rota: '/admin/produtos',
    alvo: 'novo-produto',
    titulo: 'Cadastre os produtos',
    texto: <>Cada produto tem nome, descrição, preço, categoria e fotos. No plano Start, até 30 produtos.</>,
    como: [
      <>
        Toque em {b('+ Novo produto')} e preencha {b('Nome do produto')}, {b('Descrição')}, {b('Preço')} e{' '}
        {b('Categoria')}.
      </>,
      <>Tamanhos ou sabores? Adicione variações, com valor extra ou preço próprio.</>,
      <>
        Quer controlar quantidade? Preencha {b('Quantidade em estoque')}: quando zera, o produto sai do cardápio e você
        recebe aviso.
      </>,
    ],
  },
  {
    id: 'divulgar',
    parte: 'vender',
    rota: '/admin/configuracoes',
    alvo: 'qrcode',
    titulo: 'Divulgue seu link e o QR code',
    texto: <>É por esse link que o cliente faz o pedido, sem baixar aplicativo.</>,
    como: [
      <>Copie o link e coloque na bio do Instagram, nos status e na mensagem automática do WhatsApp.</>,
      <>Toque em {b('Baixar imagem (PNG)')} pra imprimir o QR code na mesa, no balcão ou na embalagem.</>,
    ],
  },
  {
    id: 'ver-cardapio',
    parte: 'vender',
    alvo: 'ver-cardapio',
    titulo: 'Confira como o cliente vê',
    texto: (
      <>
        Este link abre seu cardápio público numa aba nova. Revise fotos, preços e horários antes de divulgar.
      </>
    ),
  },
  {
    id: 'pedidos',
    parte: 'vender',
    rota: '/admin/pedidos',
    alvo: 'pedidos-visao',
    titulo: 'Receba e prepare os pedidos',
    texto: <>Quando o pagamento é aprovado, o pedido aparece aqui como pago, na etapa {b('A preparar')}.</>,
    como: [
      <>
        No {b('Quadro')}, o botão {b('Avançar')} leva o pedido pra Preparando, Saiu para entrega (ou Pronto pra
        retirada) e Entregue.
      </>,
      <>Com uma impressora térmica Bluetooth, use {b('Conectar impressora')} e imprima a comanda.</>,
      <>Pedido de entrega: {b('Gerar link')} manda pro entregador o mapa do destino e a confirmação da entrega.</>,
    ],
  },

  {
    id: 'inicio',
    parte: 'recursos',
    rota: '/admin',
    alvo: 'menu-/admin',
    titulo: 'Início: seus números',
    texto: (
      <>
        Pra que serve: acompanhar a loja num lugar só. Mostra pedidos e faturamento, mais vendidos, seus melhores
        clientes e a lista de primeiros passos que ainda faltam.
      </>
    ),
    como: [<>No fim da tela, escolha dia, semana ou mês e mande o relatório pelo WhatsApp com um toque.</>],
  },
  {
    id: 'cupons',
    parte: 'recursos',
    alvo: 'menu-/admin/cupons',
    titulo: 'Cupons',
    texto: <>Pra que serve: atrair cliente novo ou trazer de volta quem sumiu.</>,
    como: [<>Crie um código de desconto e divulgue. O cliente aplica no carrinho.</>],
  },
  {
    id: 'combos',
    parte: 'recursos',
    alvo: 'menu-/admin/combos',
    titulo: 'Combos (ou Kits)',
    texto: <>Pra que serve: vender mais de um item por pedido, com um preço único.</>,
    como: [<>Junte produtos num combo e defina o preço. O cliente escolhe a variação de cada item.</>],
  },
  {
    id: 'sugestao',
    parte: 'recursos',
    alvo: 'menu-/admin/sugestao-inteligente',
    titulo: 'Sugestão Inteligente',
    texto: (
      <>
        Pra que serve: oferecer o acompanhamento certo na hora em que o cliente revisa o carrinho (ex.: hambúrguer →
        batata), com desconto opcional.
      </>
    ),
    como: [
      <>Ligue um produto a outro nesta tela.</>,
      <>
        É um recurso pago à parte, com 1 vínculo grátis pra testar. Pra aparecer no cardápio, ligue {b('Sugestão Inteligente')}{' '}
        em Configurações.
      </>,
    ],
  },
  {
    id: 'guardados',
    parte: 'recursos',
    alvo: 'menu-/admin/solicitacoes',
    opcional: true,
    titulo: 'Guardados',
    texto: <>Pra que serve: o cliente compra agora e pede a entrega mais tarde. As solicitações de entrega aparecem aqui.</>,
  },
  {
    id: 'estoque',
    parte: 'recursos',
    alvo: 'menu-/admin/estoque',
    opcional: true,
    titulo: 'Estoque',
    texto: <>Pra que serve: saber o que está acabando antes de faltar.</>,
    como: [<>No Pro, relatório do que está esgotado ou baixo. No Scale, também dá pra repor, ajustar e ver o histórico.</>],
  },
  {
    id: 'insumos',
    parte: 'recursos',
    alvo: 'menu-/admin/insumos',
    opcional: true,
    titulo: 'Insumos e ficha técnica',
    texto: <>Pra que serve: saber quanto custa cada produto e a sua margem de verdade.</>,
    como: [
      <>Cadastre os insumos (ex.: carne em kg, usada em gramas) e a ficha técnica de cada produto.</>,
      <>Cada venda dá baixa nos insumos, e dá pra importar a nota fiscal (XML) pra dar entrada.</>,
    ],
  },
  {
    id: 'plano',
    parte: 'recursos',
    alvo: 'menu-/admin/meu-plano',
    titulo: 'Meu Plano',
    texto: (
      <>
        Pra que serve: ver seu plano e os limites. O Start é grátis, com até 30 pedidos por mês e 30 produtos. O Basic
        libera tudo ilimitado e os avisos automáticos pro cliente no WhatsApp, também sem mensalidade.
      </>
    ),
    como: [
      <>
        Troque quando quiser, sem multa. Entre Start e Basic a troca é na hora; pra Pro e Scale você passa pelo pagamento
        com cartão; descer de um plano pago vale a partir da próxima renovação.
      </>,
    ],
  },
  {
    id: 'fim',
    parte: 'fim',
    titulo: 'Tudo pronto pra vender!',
    texto: (
      <>
        A lista de primeiros passos no {b('Início')} mostra o que ainda falta. Pra rever este passeio, use o botão{' '}
        {b('Tutorial')} no topo. Se preferir ler com calma, o guia completo explica cada etapa.
      </>
    ),
  },
];

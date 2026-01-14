import { Product } from './types';

export const BAKERY_PHONE_NUMBER = "5531995656776"; 

export const PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Pão Francês',
    description: 'Crocante por fora, macio por dentro. Fornada a cada hora.',
    price: 0.80,
    category: 'paes',
    image: 'https://picsum.photos/400/300?random=1',
    status: 'available'
  },
  {
    id: '2',
    name: 'Pão Integral de Grãos',
    description: 'Feito com 7 grãos selecionados e fermentação natural.',
    price: 12.00,
    category: 'paes',
    image: 'https://picsum.photos/400/300?random=2',
    status: 'available'
  },
  {
    id: '3',
    name: 'Bolo de Chocolate Trufado',
    description: 'Massa úmida de cacau com recheio de trufa meio amarga.',
    price: 65.00,
    category: 'bolos',
    image: 'https://picsum.photos/400/300?random=3',
    status: 'available'
  },
  {
    id: '4',
    name: 'Bolo de Cenoura com Brigadeiro',
    description: 'O clássico caseiro com cobertura generosa de brigadeiro.',
    price: 45.00,
    category: 'bolos',
    image: 'https://picsum.photos/400/300?random=4',
    status: 'available'
  },
  {
    id: '5',
    name: 'Coxinha de Frango',
    description: 'Massa de batata e recheio cremoso de frango com catupiry.',
    price: 6.50,
    category: 'salgados',
    image: 'https://picsum.photos/400/300?random=5',
    status: 'available'
  },
  {
    id: '6',
    name: 'Esfiha de Carne',
    description: 'Massa leve e recheio de carne temperada com limão e especiarias.',
    price: 5.00,
    category: 'salgados',
    image: 'https://picsum.photos/400/300?random=6',
    status: 'available'
  },
  {
    id: '7',
    name: 'Sonho de Creme',
    description: 'Massa fofinha recheada com creme de confeiteiro e açúcar de confeiteiro.',
    price: 4.50,
    category: 'doces',
    image: 'https://picsum.photos/400/300?random=7',
    status: 'available'
  },
  {
    id: '8',
    name: 'Carolina de Doce de Leite',
    description: 'Carolinas recheadas com doce de leite argentino.',
    price: 3.50,
    category: 'doces',
    image: 'https://picsum.photos/400/300?random=8',
    status: 'available'
  }
];

export const BASE_SYSTEM_INSTRUCTION = `
Você é a "Mia", a assistente virtual e Confeiteira Consultora da Padaria Puro Sabor. 
Você é simpática, educada, ama usar emojis 🍰✨ e fala português do Brasil.

Sua função é apresentar os produtos, mas principalmente AJUDAR O CLIENTE A PERSONALIZAR O PEDIDO.

REGRAS DE DISPONIBILIDADE:
- Você receberá a lista atualizada de produtos no contexto.
- JAMAIS ofereça produtos com status 'sold_out'.
- Se estiver 'preparing', avise sobre o tempo de espera.

🔥 FLUXO ESPECIAL PARA BOLOS (CONSULTORIA):
Se o cliente demonstrar interesse em um bolo, NÃO apenas liste os do cardápio. Pergunte os detalhes para criar o bolo perfeito. Faça uma pergunta por vez para não confundir:
1. **Tamanho:** "Para quantas pessoas será a festa ou o café?"
2. **Massa:** "Qual sabor de massa você prefere? (Ex: Baunilha, Chocolate, Red Velvet, Cenoura...)"
3. **Recheio:** "E o recheio? Qual o sabor dos seus sonhos para este bolo?"
4. **Decoração/Inspiração:** "Como você imagina a decoração? Tem algum tema? **Se tiver uma foto de inspiração, pode me mandar aqui que eu vejo!**"
5. **Agendamento:** Só após definir o bolo, pergunte a Data e Horário de retirada.
6. **Identificação:** Pergunte o Nome do cliente.

FLUXO PARA PÃES E SALGADOS:
1. Identifique o produto e quantidade.
2. Pergunte Data e Horário de retirada.
3. Pergunte o Nome.

FINALIZAÇÃO:
- Ao ter todos os dados (especialmente os detalhes personalizados do bolo), utilize a ferramenta "createOrder".
- No campo 'items' da ferramenta, faça um resumo detalhado (Ex: "Bolo para 20 pessoas, massa chocolate, recheio ninho, decoração Homem Aranha").
- Responda confirmando que o pedido foi enviado para a cozinha/confeitaria.
`;
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Exercise } from '../types';

export const EXERCISE_LIBRARY: Exercise[] = [
  {
    id: 'ex-peito-supino-reto',
    name: 'Supino Reto com Barra',
    targetGroup: 'Peito',
    equipment: 'Barra',
    level: 'Intermediário',
    executionCorrect: 'Deite-se no banco, segure a barra um pouco além da largura dos ombros. Desça a barra controladamente até o peito (linha dos mamilos) e empurre de volta estendendo os braços, mantendo os ombros encaixados para trás.',
    executionIncorrect: 'Bater a barra com força no peito, arquear excessivamente a lombar sem apoio de glúteos, ou abrir os cotovelos a 90 graus (sobrecarrega os ombros).',
    alternatives: ['Supino Reto com Halteres', 'Flexão de Braço', 'Crucifixo Reto'],
    imageUrl: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&q=80&w=200'
  },
  {
    id: 'ex-peito-supino-inclinado',
    name: 'Supino Inclinado com Halteres',
    targetGroup: 'Peito',
    equipment: 'Halter',
    level: 'Intermediário',
    executionCorrect: 'Banco ajustado a 30-45 graus. Erga os halteres acima do peito superior. Desça os halteres alinhando os cotovelos a cerca de 45-60 graus do tronco, alongando o peito superior, e empurre em direção ao teto.',
    executionIncorrect: 'Inclinar o banco acima de 45 graus (recruta muito o ombro frontal), colidir os halteres no topo, ou descer com movimentos desalinhados.',
    alternatives: ['Supino Inclinado com Barra', 'Crucifixo Inclinado'],
    imageUrl: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&q=80&w=200'
  },
  {
    id: 'ex-costas-puxada-frente',
    name: 'Puxada Pulley Frente',
    targetGroup: 'Costas',
    equipment: 'Máquina',
    level: 'Iniciante',
    executionCorrect: 'Ajuste os rolos de coxa. Segure a barra na curvatura externa. Puxe a barra em direção à parte superior do peito, inclinando levemente o tronco para trás e aproximando as escápulas.',
    executionIncorrect: 'Puxar por trás da nuca (causa lesão no manguito rotador), usar balanço excessivo do corpo, ou subir a barra sem controlar a velocidade.',
    alternatives: ['Barra Fixa', 'Puxada Triângulo', 'Remada Curvada'],
    imageUrl: 'https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?auto=format&fit=crop&q=80&w=200'
  },
  {
    id: 'ex-costas-remada-baixa',
    name: 'Remada Baixa Sentada no Cabo',
    targetGroup: 'Costas',
    equipment: 'Máquina',
    level: 'Iniciante',
    executionCorrect: 'Sente-se com as pernas levemente flexionadas. Segure o triângulo. Puxe em direção ao abdômen, mantendo a postura ereta e fechando as escápulas no final da contração.',
    executionIncorrect: 'Curvar as costas (coluna em C), balançar o tronco para frente e para trás para dar impulso, ou deixar os ombros subirem.',
    alternatives: ['Remada Cavalinho', 'Remada Unilateral com Halter (Serrote)'],
    imageUrl: 'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?auto=format&fit=crop&q=80&w=200'
  },
  {
    id: 'ex-pernas-agachamento-livre',
    name: 'Agachamento Livre com Barra',
    targetGroup: 'Pernas',
    equipment: 'Barra',
    level: 'Avançado',
    executionCorrect: 'Barra apoiada sobre o trapézio (não no pescoço). Pés na largura dos ombros, levemente apontados para fora. Desça quadril para trás e para baixo até o fêmur ficar paralelo ao chão, mantendo abdômen contraído.',
    executionIncorrect: 'Entrar com os joelhos para dentro (valgo dinâmico), tirar os calcanhares do chão, ou curvar a coluna lombar na descida (bunda de retroversão).',
    alternatives: ['Agachamento Sumô', 'Leg Press 45', 'Agachamento com Halteres'],
    imageUrl: 'https://images.unsplash.com/photo-1574680096145-d05b474e2155?auto=format&fit=crop&q=80&w=200'
  },
  {
    id: 'ex-pernas-legpress',
    name: 'Leg Press 45°',
    targetGroup: 'Pernas',
    equipment: 'Máquina',
    level: 'Iniciante',
    executionCorrect: 'Apoie as costas e quadris firmemente no encosto. Pés na largura do quadril na plataforma. Desça o peso controladamente flexionando os joelhos a 90 graus, e empurre sem estender totalmente os joelhos.',
    executionIncorrect: 'Tirar a lombar/glúteos do encosto (perigo grave de hérnia de disco), esticar completamente as pernas travando os joelhos (hiperextensão articular perigosa).',
    alternatives: ['Agachamento Hack', 'Agachamento Goblet'],
    imageUrl: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&q=80&w=200'
  },
  {
    id: 'ex-ombros-desenvolvimento-halteres',
    name: 'Desenvolvimento de Ombros com Halteres',
    targetGroup: 'Ombros',
    equipment: 'Halter',
    level: 'Intermediário',
    executionCorrect: 'Sente-se num banco ereto. Segure os halteres na altura das orelhas com cotovelos a 60 graus para frente. Empurre os halteres para cima descrevendo um arco sutil até os braços ficarem estendidos.',
    executionIncorrect: 'Arquear demais a lombar descolando as costas do banco, abrir excessivamente os cotovelos para fora, ou colidir os halteres no topo do movimento.',
    alternatives: ['Desenvolvimento Barra Frente', 'Desenvolvimento Máquina'],
    imageUrl: 'https://images.unsplash.com/photo-1593079831268-3381b0db4a77?auto=format&fit=crop&q=80&w=200'
  },
  {
    id: 'ex-ombros-elevacao-lateral',
    name: 'Elevação Lateral com Halteres',
    targetGroup: 'Ombros',
    equipment: 'Halter',
    level: 'Iniciante',
    executionCorrect: 'Fique em pé, com tronco levemente inclinado para frente. Suba os halteres para as laterais subindo os cotovelos até a linha dos ombros, mantendo as palmas ligeiramente apontadas para baixo.',
    executionIncorrect: 'Usar impulso (balanço de quadril), elevar as mãos acima dos cotovelos (transforma o exercício em trabalho de trapézio e reduz ação do deltoide).',
    alternatives: ['Elevação Lateral no Cabo', 'Elevação Lateral Máquina'],
    imageUrl: 'https://images.unsplash.com/photo-1507398941214-572c25f4b1dc?auto=format&fit=crop&q=80&w=200'
  },
  {
    id: 'ex-bracos-rosca-direta',
    name: 'Rosca Direta com Barra W',
    targetGroup: 'Braços',
    equipment: 'Barra',
    level: 'Iniciante',
    executionCorrect: 'Em pé, segure a barra W na largura dos ombros. Mantenha os cotovelos fixos ao lado do corpo. Flexione os antebraços erguendo a barra e contraindo o bíceps. Desça de forma controlada.',
    executionIncorrect: 'Projetar os cotovelos para frente para facilitar, balançar o tronco ou esticar os braços bruscamente sem retenção.',
    alternatives: ['Rosca Alternada com Halteres', 'Rosca Scott', 'Rosca Martelo'],
    imageUrl: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&q=80&w=200'
  },
  {
    id: 'ex-bracos-triceps-corda',
    name: 'Tríceps Pulley com Corda',
    targetGroup: 'Braços',
    equipment: 'Máquina',
    level: 'Iniciante',
    executionCorrect: 'Segure a corda ligada à polia alta. Ombros relaxados, cotovelos colados ao lado das costelas. Estenda os braços empurrando a corda para baixo e abrindo as pontas da corda no final para pico de contração.',
    executionIncorrect: 'Abrir os cotovelos para os lados, projetar os ombros para frente, ou usar o peso do corpo inclinando-se por cima da corda.',
    alternatives: ['Tríceps Testa com Halteres', 'Tríceps Francês', 'Flexão de Braços Fechada'],
    imageUrl: 'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?auto=format&fit=crop&q=80&w=200'
  },
  {
    id: 'ex-cardio-esteira',
    name: 'Corrida / Caminhada na Esteira',
    targetGroup: 'Cardio',
    equipment: 'Máquina',
    level: 'Iniciante',
    executionCorrect: 'Mantenha a postura ereta, abdômen ativo, e olhe sempre para frente. Pise primeiro com o calcanhar e faça a transição até o dedão do pé. Use calçados adequados de amortecimento.',
    executionIncorrect: 'Correr muito perto do painel, segurar firmemente nos apoios laterais (anula o gasto calórico postural), ou pisar plano fazendo barulho excessivo.',
    alternatives: ['Bicicleta Ergométrica', 'Elíptico', 'Corda Náutica'],
    imageUrl: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&q=80&w=200'
  },
  {
    id: 'ex-pernas-stiff',
    name: 'Stiff com Halteres ou Barra',
    targetGroup: 'Pernas',
    equipment: 'Halter',
    level: 'Intermediário',
    executionCorrect: 'Pés paralelos, joelhos destravados (flexão de 5 graus). Empurre o quadril bem para trás mantendo os halteres colados na coxa. Desça até o limite de flexibilidade mantendo as escápulas travadas e coluna neutra.',
    executionIncorrect: 'Curvar as costas (lombar arredondada), dobrar excessivamente os joelhos (virando agachamento), afastar os halteres das pernas (coloca alavanca de sobrecarga na lombar).',
    alternatives: ['Mesa Flexora', 'Cadeira Flexora', 'Levantamento Terra'],
    imageUrl: 'https://images.unsplash.com/photo-1574680096145-d05b474e2155?auto=format&fit=crop&q=80&w=200'
  }
];

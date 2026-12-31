export const QUEST_JOURNEY = Object.freeze([
  { id: 'visit-novice-forest', number: 1, icon: '✦', title: 'Primeiros passos', description: 'Visite a Floresta dos Novatos.', target: 1, counter: 'forestVisit', gold: 1000, experience: 1000 },
  { id: 'defeat-five-monsters', number: 2, icon: '⚔', title: 'Primeiro combate', description: 'Derrote 5 monstros.', target: 5, counter: 'monsterKills', gold: 1000, experience: 1000 },
  { id: 'defeat-ten-monsters', number: 3, icon: '⚔', title: 'Caçador iniciante', description: 'Derrote 10 monstros após aceitar esta missão.', target: 10, counter: 'monsterKills', gold: 1000, experience: 1000 },
  { id: 'obtain-waifu-card', number: 4, icon: '♡', title: 'Uma nova companheira', description: 'Obtenha uma carta waifu.', target: 1, counter: 'waifuCards', gold: 1000, experience: 1000 },
  { id: 'place-waifu-home', number: 5, icon: '⌂', title: 'Um lugar para ela', description: 'Envie uma carta waifu para a Casa.', target: 1, counter: 'housePlacements', gold: 1000, experience: 1000 },
  { id: 'equip-waifu-card', number: 6, icon: '♜', title: 'Formar vínculo de combate', description: 'Equipe uma carta waifu.', target: 1, counter: 'equippedCards', gold: 1000, experience: 1000 },
  { id: 'gift-waifu', number: 7, icon: '❀', title: 'Um presente especial', description: 'Envie um presente para uma waifu.', target: 1, counter: 'gifts', gold: 1000, experience: 1000 },
  { id: 'purchase-item', number: 8, icon: '◈', title: 'Preparação', description: 'Compre um item na Loja.', target: 1, counter: 'purchases', gold: 1000, experience: 1000 },
  { id: 'consume-item', number: 9, icon: '⚗', title: 'Hora de usar', description: 'Consuma um item do inventário.', target: 1, counter: 'consumptions', gold: 1000, experience: 1000 },
  { id: 'defeat-boss', number: 10, icon: '♛', title: 'Prova de coragem', description: 'Derrote um Boss.', target: 1, counter: 'bossKills', gold: 10000, experience: 10000, demonCoins: 1000 }
]);

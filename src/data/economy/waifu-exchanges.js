const WAIFU_EXCHANGES = Object.freeze({
  "cordilheira-wizard-statue": Object.freeze({
    id: "cordilheira-wizard-statue",
    waifuId: "hecathria",
    currencyItemId: "demon-coin",
    price: 1000
  })
});

export function getWaifuExchange(exchangeId) {
  return WAIFU_EXCHANGES[exchangeId] || null;
}

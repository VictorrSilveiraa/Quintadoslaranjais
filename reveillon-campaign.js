(function campaignFactory(scope, factory) {
  const campaign = factory();
  if (typeof module === 'object' && module.exports) module.exports = campaign;
  if (scope) scope.ReveillonCampaign = campaign;
  if (typeof document !== 'undefined') {
    document.documentElement.classList.add(campaign.isActive() ? 'reveillon-active' : 'reveillon-expired');
  }
})(typeof window !== 'undefined' ? window : globalThis, function createCampaign() {
  const timezone = 'America/Fortaleza';
  const sessionKey = 'quinta-reveillon-2027-seen';
  const message = 'Olá! Vi a programação do Réveillon 2027 da Quinta dos Laranjais e gostaria de receber mais informações sobre o evento.';
  const whatsappUrl = `https://wa.me/5588999279960?text=${encodeURIComponent(message)}`;

  function isActive(date = new Date()) {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(date);
    const value = Object.fromEntries(parts.map(({ type, value: part }) => [type, part]));
    return `${value.year}-${value.month}-${value.day}` < '2027-01-02';
  }

  return Object.freeze({ isActive, sessionKey, whatsappUrl });
});

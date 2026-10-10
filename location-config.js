/*
 * Configure a chave pública do Geoapify antes da publicação.
 * Restrinja a chave aos domínios oficiais do site e a http://localhost:8765.
 * Consulte LOCAL_DEVELOPMENT.md antes de alterar origem ou porta.
 * Sem uma chave válida, o planejador permanece oculto e os links de rota continuam funcionando.
 */
const geoapifySiteConfig = window.QuintaSiteConfig?.services?.geoapify;

window.QuintaLocationConfig = Object.freeze({
  geoapifyApiKey: "6dbe820246cc4709867211f391fa3172",
  requiredDevelopmentOrigins: geoapifySiteConfig?.requiredDevelopmentOrigins || Object.freeze(['http://localhost:8765'])
});

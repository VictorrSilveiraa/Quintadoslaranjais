# Padronização do ambiente local e dos endereços do site

> **Execução:** aplicar este plano no working tree atual, que é a implementação vigente segundo `AGENTS.md`. Não criar checkout isolado a partir do `HEAD`, pois ele perderia as alterações ainda não commitadas que compõem o site atual.

**Objetivo:** estabelecer `http://localhost:8765` como endereço local canônico, centralizar o catálogo de páginas e impedir que portas, domínios ou rotas divergentes sejam introduzidos sem detecção.

**Arquitetura:** um módulo UMD pequeno, `site-config.js`, será consumido tanto pelo navegador quanto pelo servidor Node. Os links internos continuarão relativos para funcionarem no futuro domínio e no modo `file://`; a configuração central definirá a origem local, as páginas oficiais e os serviços externos. Testes de contrato validarão o servidor e todos os HTMLs. Um guia curto documentará a inicialização local e a liberação do Geoapify.

**Tecnologias:** HTML, JavaScript vanilla, Node Test Runner.

---

## Task 1: Criar o contrato central de endereços

**Arquivos:**
- Criar: `site-config.test.js`
- Criar: `site-config.js`

1. Escrever testes que consumam a configuração real e verifiquem o comportamento público: origem local canônica, resolução das quatro páginas oficiais e classificação de origens local canônica, alternativa e produção.
2. Rodar `node --test site-config.test.js` e confirmar falha pela ausência do módulo.
3. Implementar o módulo UMD com dados imutáveis e helpers de resolução/classificação.
4. Rodar novamente o teste e confirmar aprovação.

## Task 2: Integrar servidor e páginas ao contrato

**Arquivos:**
- Criar: `site-links.test.js`
- Modificar: `serve-lan.cjs`
- Modificar: `scripts/check-search.cjs`
- Modificar: `index.html`
- Modificar: `busca.html`
- Modificar: `experiencias.html`
- Modificar: `contato.html`
- Modificar: `booking-controller.js`

1. Escrever testes de integração que iniciem o servidor real, confirmem o endereço canônico e verifiquem que todas as páginas cadastradas existem, carregam `site-config.js` e não contêm links internos absolutos para localhost, IP ou `file://`.
2. Rodar os testes e observar a falha antes da integração.
3. Fazer servidor, verificação de busca e redirecionamento da reserva consumirem o contrato; carregar a configuração nas quatro páginas.
4. Rodar os testes focados e confirmar aprovação.

## Task 3: Organizar integrações externas e documentação local

**Arquivos:**
- Modificar: `location-config.js`
- Criar: `LOCAL_DEVELOPMENT.md`
- Modificar: `PROJECT_CONTEXT.md`
- Modificar: `TODO.md`

1. Acrescentar ao teste de configuração o contrato observável de integrações: Geoapify deve declarar a origem de desenvolvimento esperada e o diagnóstico deve identificar quando a página está em outra porta.
2. Rodar o teste e observar a falha.
3. Ligar a configuração do mapa ao contrato compartilhado e documentar: comando único, URLs de todas as páginas, regra para links relativos, origens a liberar no Geoapify e processo de troca para o domínio de produção.
4. Rodar testes focados e depois `node --test *.test.js`, registrando separadamente quaisquer falhas históricas já descritas em `AGENTS.md`.

## Verificação final

- Revisar todas as ocorrências de `localhost`, `127.0.0.1`, `file://` e URLs externas em arquivos do site, excluindo artefatos temporários.
- Confirmar que o servidor anuncia `http://localhost:8765/` e que cada página oficial responde com HTTP 200.
- Fazer revisão final do diff, priorizando compatibilidade com `file://`, integridade dos links relativos e ausência de exposição adicional da chave pública.

# Ambiente local — Quinta dos Laranjais

## Endereço oficial de desenvolvimento

Use sempre:

```text
http://localhost:8765/
```

Inicie o projeto na raiz com:

```bash
node serve-lan.cjs
```

O terminal deve informar `Site disponível em http://localhost:8765/`. Se a porta já estiver ocupada, encerre a instância antiga antes de iniciar outra. Não troque para outra porta para contornar o problema, porque as restrições das APIs usam a origem completa, incluindo a porta.

Evite abrir as páginas diretamente por `file://` ou por servidores que escolhem portas como `5500` e `8766`. O modo `file://` continua útil como fallback da interface, mas não é o ambiente oficial para testar integrações externas.

## Catálogo de páginas

| Área | URL local oficial | Caminho portátil |
|---|---|---|
| Página inicial | `http://localhost:8765/` | `index.html` |
| Busca e reservas | `http://localhost:8765/busca.html` | `busca.html` |
| Experiências | `http://localhost:8765/experiencias.html` | `experiencias.html` |
| Contato | `http://localhost:8765/contato.html` | `contato.html` |

As seções da página inicial usam âncoras, por exemplo `http://localhost:8765/#acomodacoes`, `#avaliacoes`, `#localizacao` e `#faq`.

Os links internos no HTML devem permanecer relativos. Assim, a mesma navegação funciona em localhost e continuará funcionando quando o domínio oficial for definido.

## Geoapify e pesquisa do mapa

A pesquisa de endereço e o cálculo da rota usam uma chave pública de navegador do Geoapify. O próprio Geoapify recomenda restringir chaves usadas no navegador pelas origens autorizadas.

No painel do projeto Geoapify, mantenha esta origem de desenvolvimento nas restrições de origem/CORS/referrer da chave:

```text
http://localhost:8765
```

### Estado verificado em 07/10/2026

- `http://localhost:8766` foi aceito pela chave atual;
- `http://localhost:8765` e `http://127.0.0.1:8765` retornaram `401 Not allowed`;
- portanto, ainda é necessário adicionar `http://localhost:8765` no painel do Geoapify;
- depois da confirmação, a autorização antiga de `http://localhost:8766` pode ser removida para evitar que dois ambientes locais voltem a coexistir.

Não use `http://localhost:8766`, `http://127.0.0.1:8765` ou `file://` como endereço cotidiano. São origens diferentes para o navegador e podem ser rejeitadas mesmo quando apontam para os mesmos arquivos.

Ao comprar o domínio, adicione primeiro as origens oficiais de produção no painel do Geoapify, por exemplo `https://dominio.com.br` e, se for usado, `https://www.dominio.com.br`. Depois registre essas origens em `site-config.js`. Não remova localhost enquanto o desenvolvimento local ainda for necessário.

Documentação oficial: [Geoapify Address Autocomplete API](https://apidocs.geoapify.com/docs/geocoding/address-autocomplete/).

## Fonte de verdade

`site-config.js` centraliza:

- origem, host e porta do ambiente local;
- catálogo das páginas oficiais;
- inventário dos domínios externos usados pelo site;
- origem local exigida para configurar o Geoapify;
- diagnóstico de origens locais divergentes.

O servidor, a verificação automatizada da busca e o redirecionamento para a página de resultados consomem esse contrato. `site-links.test.js` verifica que todas as páginas existem, carregam a configuração, não fixam endereços locais nos links internos e não usam domínios externos fora do inventário.

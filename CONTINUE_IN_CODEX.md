# CONTINUE_IN_CODEX.md

## Primeira mensagem recomendada na nova conta do Codex

Cole esta mensagem depois de abrir **esta mesma pasta do projeto** na nova conta:

> Este projeto já está em desenvolvimento e contém um handoff da sessão anterior. Antes de fazer qualquer alteração, leia integralmente `AGENTS.md`, `PROJECT_CONTEXT.md`, `DECISIONS.md` e `TODO.md`. Depois rode `git status --short` e examine o working tree atual sem descartar nenhuma alteração. O `HEAD` do Git está atrás do estado funcional presente na pasta, portanto não use reset, restore, checkout ou clean para “organizar” o repositório. Em seguida, rode a suíte de testes e me entregue apenas um diagnóstico: arquitetura atual, funcionalidades implementadas, estado do Git, testes que passam/falham, pendências prioritárias e o próximo passo recomendado. Não implemente nada nessa primeira resposta.

## Depois do diagnóstico

Compare o diagnóstico do Codex com `PROJECT_CONTEXT.md`. Se houver conflito entre o histórico antigo e o código atual, preserve o working tree e investigue antes de alterar.

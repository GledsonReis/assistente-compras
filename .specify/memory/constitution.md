<!-- SYNC IMPACT REPORT
  Version change: N/A (initial) → 1.0.0
  Modified principles: N/A (initial ratification)
  Added sections: Core Principles, Constraints, Development Workflow, Governance
  Removed sections: N/A
  Templates requiring updates:
    - .specify/templates/plan-template.md    ✅ updated
    - .specify/templates/spec-template.md    ✅ updated
    - .specify/templates/tasks-template.md   ✅ updated
  Deferred TODOs:
    - RATIFICATION_DATE set to 2026-03-05 (today, as this is the initial adoption).
-->

# Assistente de Compras — Constitution

## Core Principles

### I. Responsabilidade Única (SRP)

Cada módulo, classe ou função DEVE ter uma única responsabilidade claramente definida.
Nenhum arquivo DEVE misturar lógica de domínio, persistência e apresentação ao mesmo tempo.
Funções longas (> 20 linhas) DEVEM ser refatoradas em funções menores e bem nomeadas.
Arquivos extensos (> 200 linhas) são um sinal de alerta e DEVEM ser revisados para divisão.

**Rationale**: Código com responsabilidade única é mais fácil de entender, alterar e reutilizar.
Sem testes automatizados, a clareza estrutural é o principal mecanismo de prevenção de bugs.

### II. Nomenclatura Expressiva

Nomes de variáveis, funções, classes e arquivos DEVEM comunicar intenção sem necessidade de comentários.
Abreviações DEVEM ser evitadas, exceto quando forem convenções amplamente conhecidas (e.g., `id`, `url`).
Booleanos DEVEM ter prefixos como `is_`, `has_`, `can_` ou equivalentes na língua do projeto.
Funções DEVEM ser nomeadas como verbos (e.g., `buscar_produto`, `calcular_total`).
Classes/entidades DEVEM ser nomeadas como substantivos no singular (e.g., `Produto`, `ItemCarrinho`).

**Rationale**: Nomenclatura expressiva é documentação viva. Em um projeto sem testes automatizados,
a legibilidade do código é a principal salvaguarda contra regressões silenciosas.

### III. Simplicidade Deliberada (KISS + YAGNI)

O projeto DEVE começar simples e crescer de forma incremental e justificada.
Funcionalidades DEVEM ser implementadas somente quando há uma necessidade real e imediata — não especulativa.
A solução mais simples que resolve o problema é a solução correta.
Abstrações DEVEM ser introduzidas apenas quando há pelo menos dois casos de uso concretos que as justifiquem.
Padrões de design complexos (e.g., Factory, Observer, Strategy) DEVEM ser evitados até que a necessidade
seja inegável; prefira funções e composição direta.

**Rationale**: O projeto é intencionalmente pequeno. Complexidade prematura aumenta custo de manutenção
sem agregar valor imediato, e sem testes automatizados a superfície de risco cresce com cada abstração
desnecessária.

### IV. Escalabilidade por Camadas Claras

O código DEVE ser organizado em camadas com fronteiras bem definidas:
- **Entradas** (UI, API, CLI): recebem input externo, não contêm lógica de negócio.
- **Serviços / Casos de Uso**: contêm a lógica de negócio, não conhecem detalhes de UI ou banco.
- **Repositórios / Adapters**: isolam acesso a dados e serviços externos.

Dependências DEVEM fluir da camada externa para a interna (nunca o contrário).
Novos módulos DEVEM ser adicionados dentro dessas camadas, sem quebrar as fronteiras existentes.

**Rationale**: A separação em camadas é o mecanismo central que permite ao projeto crescer sem
reescrita. É a fundação da escalabilidade pretendida.

### V. Sem Testes Automatizados

O projeto NÃO possui testes automatizados (unitários, integração ou E2E).
Essa decisão é uma restrição de escopo deliberada e DEVE ser documentada em cada spec de feature.
A compensação DEVE vir de: nomenclatura expressiva, funções puras sempre que possível,
código revisável via código mesmo (code review, leitura direta), e acceptance scenarios verificados manualmente.
A adição de testes automatizados DEVE passar por revisão da constituição antes de ser implementada.

**Rationale**: Para manter o projeto simples e pequeno, elimina-se o overhead de infraestrutura de testes.
Os princípios I, II e III compensam parcialmente esse risco ao tornar o código mais legível e verificável.

### VI. Código Limpo é Código Revisável

Todo código mergeado DEVE ser compreensível por outro desenvolvedor sem consultar o autor.
Comentários DEVEM explicar o "porquê", nunca o "o quê" (o código já diz o quê).
Comentários desatualizados são piores que a ausência de comentários e DEVEM ser removidos.
Dead code (código comentado, funções não usadas) NÃO DEVE ser mantido no repositório.

**Rationale**: Sem testes, a revisão humana é a principal barreira de qualidade. Código limpo
facilita revisões eficazes.

## Constraints

- **Sem frameworks desnecessários**: uma nova dependência DEVE ser justificada por necessidade
  concreta; bibliotecas de utilidade geral DEVEM ser preferidas a frameworks opinados de grande porte.
- **Sem banco de dados por padrão**: persistência DEVE começar com a solução mais simples disponível
  (arquivo, SQLite, etc.) e migrar para sistemas mais robustos somente quando o volume justificar.
- **Sem automação de testes**: conforme Princípio V — restrição arquitetural ativa.
- **Estrutura de projeto mínima**: `src/` para código, `docs/` para documentação, `specs/` para specs.
  Não criar diretórios sem uso concreto.

## Development Workflow

1. **Especificar antes de implementar**: toda feature de tamanho médio-grande DEVE ter uma spec
   (`spec.md`) antes da implementação iniciar.
2. **Uma coisa de cada vez**: pull requests DEVEM ser focados — um PR por feature ou fix.
3. **Revisão antes de merge**: todo código DEVE ser revisado por pelo menos um par antes de merge.
4. **Acceptance Scenarios manuais**: ao concluir uma feature, os cenários de aceitação da spec DEVEM
   ser verificados manualmente pelo implementador ou par antes de fechar o PR.
5. **Commits atômicos e descritivos**: cada commit DEVE representar uma mudança coesa com mensagem
   no formato `<tipo>: <descrição>` (e.g., `feat: adiciona busca por categoria`, `fix: corrige cálculo de frete`).

## Governance

Esta constituição DEVE superseder qualquer outra prática ou padrão adotado no projeto.
Toda emenda DEVE:
1. Ser proposta com justificativa por escrito.
2. Receber aprovação de pelo menos um outro membro ativo do projeto.
3. Incrementar a versão conforme semver (MAJOR/MINOR/PATCH).
4. Atualizar os templates dependentes em `.specify/templates/`.

Violações conhecidas DEVEM ser documentadas no arquivo de spec ou plano da feature afetada,
com justificativa explícita no campo "Complexity Tracking".

Revisão de conformidade DEVE ocorrer a cada nova feature de escopo significativo (ao preencher `plan.md`).

**Version**: 1.0.0 | **Ratified**: 2026-03-05 | **Last Amended**: 2026-03-05

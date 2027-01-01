export default {
  slug: "squad-engine",
  repository: "squad-engine",
  site: "https://norisilva.github.io/squad-engine/",
  area: "agents",
  since: "2026-08-12",
  stack: ["Python", "PyYAML", "pytest", "Ruff", "mypy", "pre-commit", "Git", "YAML", "JSON Lines"],
  history: [
    {
      date: "2026-08-12",
      pt: {
        title: "Primeira squad em operação",
        delivered: "Agentes com papéis definidos passam a trabalhar no repositório de um produto real de telemetria.",
        measured: "7 regras apontavam para arquivos ou pastas que não existiam.",
        learned: "A squad foi definida mais rápido do que foi verificada.",
      },
      en: {
        title: "First squad in operation",
        delivered: "Agents with defined roles begin to work in the repository of a real telemetry product.",
        measured: "7 rules pointed to files or folders that did not exist.",
        learned: "The squad was defined faster than it was verified.",
      },
    },
    {
      date: "2026-08-13",
      pt: {
        title: "Validação antes do commit",
        delivered: "Um validador confere regras, caminhos e domínios da squad a cada commit.",
        measured: "A primeira execução achou 2 referências mortas e 9 arquivos com codificação incorreta.",
        learned: "O levantamento manual não tinha encontrado esses casos.",
      },
      en: {
        title: "Validation before commit",
        delivered: "A validator checks the squad's rules, paths and domains on every commit.",
        measured: "The first run found 2 dead references and 9 files with incorrect encoding.",
        learned: "The manual survey had not found these cases.",
      },
    },
    {
      date: "2026-08-16",
      pt: {
        title: "Registro de trabalho protegido",
        delivered: "O registro de trabalho ganha validador próprio, arquivo morto e um único ponto de escrita.",
        measured: "Uma falha escondia 1 identificador repetido e 10 caminhos defasados.",
        learned: "A proteção do estado não pode depender só da disciplina de quem escreve.",
      },
      en: {
        title: "Protected work record",
        delivered: "The work record gains its own validator, an archive and a single point of writing.",
        measured: "One failure was hiding 1 duplicate identifier and 10 outdated paths.",
        learned: "Protecting the state cannot depend only on the discipline of whoever writes it.",
      },
    },
    {
      date: "2026-08-16",
      pt: {
        title: "Motor independente e configurável",
        delivered: "O motor sai do produto de origem e vira projeto independente, ajustado por um arquivo de configuração.",
        measured: "90+ casos de teste aprovados.",
      },
      en: {
        title: "Independent, configurable engine",
        delivered: "The engine leaves its original product and becomes an independent project, adjusted through a configuration file.",
        measured: "90+ test cases passing.",
      },
    },
  ],
  pt: {
    name: "squad-engine",
    search: {
      title: "squad-engine: times agênticos sem chave de API",
      description: "Motor que leva times agênticos a assistentes de código via chat, em qualquer domínio. Roda no próprio repositório, com Git e Python, sem chave de API.",
    },
    tag: "Motor para times agênticos",
    stage: "O motor",
    brief: "Dá disciplina de engenharia a um time de agentes. Nasceu dentro do Ultimate Apex, em uso real.",
    lead: "Leva times agênticos para assistentes de código via chat, em qualquer domínio, sem chave de API.",
    cover: "Página do squad-engine com a proposta do projeto",
    facts: [
      { value: "90+", label: "casos de teste automatizado" },
      { value: "8+", label: "verificações de estado da squad" },
      { value: "0", label: "chaves de API exigidas" },
    ],
    how: "Nasceu dentro do Ultimate Apex e evoluiu para a Vic Squad Builder. O motor roda dentro do próprio repositório, com Git, Python e hooks, sem chave de API nem modelo local. Um registro em arquivo guarda cada passagem de trabalho entre papéis, e validadores conferem esse estado antes do commit e na integração contínua. Cada projeto declara seus valores em um arquivo de configuração e não edita o motor.",
    use: [
      "Projetos que usam assistentes de código por chat",
      "Ambientes sem chave de API e sem modelo local",
      "Repositórios com vários papéis de agente",
      "Verificação no commit e na integração contínua",
    ],
  },
  en: {
    name: "squad-engine",
    search: {
      title: "squad-engine: agentic teams with no API key",
      description: "Engine that brings agentic teams to chat-based coding assistants, in any domain. Runs inside the repository with Git and Python, with no API key.",
    },
    tag: "Engine for agentic teams",
    stage: "The engine",
    brief: "Gives a team of agents engineering discipline. Born inside Ultimate Apex, in real use.",
    lead: "Brings agentic teams to chat-based coding assistants, in any domain, with no API key.",
    cover: "squad-engine page with the project's proposition",
    facts: [
      { value: "90+", label: "automated test cases" },
      { value: "8+", label: "checks on squad state" },
      { value: "0", label: "API keys required" },
    ],
    how: "It was born inside Ultimate Apex and evolved into Vic Squad Builder. The engine runs inside the repository itself, with Git, Python and hooks, and needs no API key or local model. A file-based record keeps every handoff between roles, and validators check that state before each commit and in continuous integration. Each project declares its values in a configuration file and does not edit the engine.",
    use: [
      "Projects that use chat-based coding assistants",
      "Environments with no API key and no local model",
      "Repositories with several agent roles",
      "Checks at commit time and in continuous integration",
    ],
  },
};

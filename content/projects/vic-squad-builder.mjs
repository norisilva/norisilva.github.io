export default {
  slug: "vic-squad-builder",
  repository: "vic-squad-builder",
  site: "https://norisilva.github.io/platform-vic-squad-builder/",
  area: "agents",
  since: "2026-08-16",
  stack: [
    "Python",
    "Angular",
    "TypeScript",
    "pytest",
    "Git hooks",
    "Checkstyle",
    "PMD",
    "SpotBugs",
    "ArchUnit",
    "k6",
    "Claude Code",
    "GitHub Copilot",
  ],
  history: [
    {
      date: "2026-08-16",
      pt: {
        title: "Primeiro agente consultor",
        delivered: "Um agente e quatro habilidades passam a montar, validar e diagnosticar squads dentro de um repositório.",
        learned: "Um agente generalista demais falha quando precisa se aprofundar em uma tecnologia específica.",
      },
      en: {
        title: "First consulting agent",
        delivered: "One agent and four skills begin to assemble, validate and diagnose squads inside a repository.",
        learned: "An agent that is too general fails when it has to go deep into a specific technology.",
      },
    },
    {
      date: "2026-08-20",
      pt: {
        title: "Seis agentes especializados",
        delivered: "O agente único dá lugar a seis agentes, cada um com uma responsabilidade e contratos em arquivo.",
        measured: "A suíte subiu de 127 para 223 testes, todos aprovados.",
        learned: "A documentação dizia que os hooks estavam ativos, mas nenhuma squad montada os tinha.",
      },
      en: {
        title: "Six specialized agents",
        delivered: "The single agent gives way to six agents, each with one responsibility and file-based contracts.",
        measured: "The suite grew from 127 to 223 tests, all passing.",
        learned: "The documentation said the hooks were active, but no assembled squad had them.",
      },
    },
    {
      date: "2026-08-24",
      pt: {
        title: "Uma squad, vários repositórios",
        delivered: "Uma squad passa a cobrir vários repositórios de microsserviços, com migração a partir do repositório único.",
        measured: "357+ testes aprovados na suíte completa.",
        learned: "A unidade de trabalho da squad é o produto, não o repositório.",
      },
      en: {
        title: "One squad, several repositories",
        delivered: "One squad now covers several microservice repositories, with a migration path from the single repository model.",
        measured: "357+ tests passing in the full suite.",
        learned: "The squad's unit of work is the product, not the repository.",
      },
    },
    {
      date: "2026-08-27",
      pt: {
        title: "Primeiro lançamento oficial",
        delivered: "A versão 0.1.0 reúne sete papéis, instalador visual e suporte a Claude Code e GitHub Copilot.",
        measured: "384+ testes aprovados.",
        learned: "Um só papel acumulava liderança técnica e arquitetura de solução, e foi dividido em dois.",
      },
      en: {
        title: "First official release",
        delivered: "Version 0.1.0 brings together seven roles, a visual installer and support for Claude Code and GitHub Copilot.",
        measured: "384+ tests passing.",
        learned: "One role combined technical leadership and solution architecture, and was split in two.",
      },
    },
    {
      date: "2026-08-30",
      pt: {
        title: "Instalação com diagnóstico",
        delivered: "O instalador confere Python, pip, dependências, GitHub CLI e autenticação antes de abrir a interface.",
        measured: "5+ verificações de ambiente em um só comando.",
        learned: "Sem essa verificação, a pessoa chegava ao chat com o ambiente quebrado sem saber.",
      },
      en: {
        title: "Installation with diagnostics",
        delivered: "The installer checks Python, pip, dependencies, GitHub CLI and authentication before opening the interface.",
        measured: "5+ environment checks in a single command.",
        learned: "Without this check, people reached the chat with a broken environment and did not know it.",
      },
    },
    {
      planned: true,
      pt: {
        title: "Extensão para VS Code",
        delivered: "Uma extensão somente leitura mostra, no editor, os domínios e o registro de trabalho da squad.",
      },
      en: {
        title: "VS Code extension",
        delivered: "A read-only extension shows the squad's domains and work record inside the editor.",
      },
    },
    {
      planned: true,
      pt: {
        title: "Validação ao vivo no Copilot",
        delivered: "Um roteiro manual, no editor real, confirma se a delegação entre agentes funciona na prática.",
      },
      en: {
        title: "Live validation in Copilot",
        delivered: "A manual script, run in the real editor, confirms whether delegation between agents works in practice.",
      },
    },
  ],
  pt: {
    name: "Vic Squad Builder",
    search: {
      title: "Vic Squad Builder: times agênticos no repositório",
      description: "Projeta, monta e governa times agênticos dentro do repositório. Papéis de produto, arquitetura, desenvolvimento e QA, com aprovação humana em cada fase.",
    },
    tag: "Fábrica de times agênticos",
    stage: "A fábrica",
    brief: "A evolução do squad-engine: entrevista o time, monta a squad e a governa, com aprovação humana em cada fase.",
    lead: "Projeta, monta e governa times agênticos dentro do repositório, com revisão humana em cada fase.",
    cover: "Página da Vic Squad Builder com a proposta do produto",
    facts: [
      { value: "6+", label: "agentes que montam a squad" },
      { value: "7+", label: "papéis na squad montada" },
      { value: "419+", label: "testes automatizados aprovados" },
      { value: "2+", label: "assistentes atendidos, Claude Code e GitHub Copilot" },
    ],
    how: "É a evolução do squad-engine, e do uso dele nasceu o Norwright. A Fábrica entrevista o time, valida a configuração e monta a squad dentro do repositório. A squad montada separa papéis de negócio, produto, arquitetura, desenvolvimento, revisão e QA, que passam trabalho só por um registro em arquivo. Cada fase tem critério de entrada e de saída, e a aprovação é sempre humana.",
    use: [
      "Montagem de squads em repositório novo ou existente",
      "Produtos divididos em vários repositórios de microsserviços",
      "Auditoria e diagnóstico de squads já montadas",
      "Verificação automática de código Java",
    ],
  },
  en: {
    name: "Vic Squad Builder",
    search: {
      title: "Vic Squad Builder: agentic teams in your repository",
      description: "Designs, assembles and governs agentic teams inside the repository. Product, architecture, development and QA roles, with human approval in every phase.",
    },
    tag: "Agentic team factory",
    stage: "The factory",
    brief: "The evolution of squad-engine: it interviews the team, assembles the squad and governs it, with human approval in every phase.",
    lead: "Designs, assembles and governs agentic teams inside the repository, with human review in every phase.",
    cover: "Vic Squad Builder page with the product's proposition",
    facts: [
      { value: "6+", label: "agents that assemble the squad" },
      { value: "7+", label: "roles in the assembled squad" },
      { value: "419+", label: "automated tests passing" },
      { value: "2+", label: "assistants supported, Claude Code and GitHub Copilot" },
    ],
    how: "It is the evolution of squad-engine, and its use gave rise to Norwright. The Factory interviews the team, validates the configuration and assembles the squad inside the repository. The assembled squad separates business, product, architecture, development, review and QA roles, which hand work over only through a file-based record. Each phase has entry and exit criteria, and approval is always human.",
    use: [
      "Squad assembly in a new or existing repository",
      "Products split across several microservice repositories",
      "Audit and diagnosis of squads already in place",
      "Automated checks for Java code",
    ],
  },
};

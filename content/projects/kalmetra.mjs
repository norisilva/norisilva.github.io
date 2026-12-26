export default {
  slug: "kalmetra",
  site: "https://norisilva.github.io/kalmetra/",
  area: "products",
  stack: [
    "Python",
    "FastAPI",
    "Uvicorn",
    "SQLite",
    "OpenAPI",
    "TypeScript",
    "React",
    "Vite",
    "Tailwind CSS",
    "uPlot",
    "PyInstaller",
    "GitHub Actions",
  ],
  history: [
    {
      date: "2026-12-13",
      pt: {
        title: "Gravação de cada sessão",
        delivered: "Cada sessão vai direto para o disco e pode ser recuperada se a gravação for interrompida.",
        learned: "Cada ferramenta de telemetria refaz o mesmo adaptador para cada jogo.",
      },
      en: {
        title: "Every session recorded",
        delivered: "Each session goes straight to disk and can be recovered if the recording is interrupted.",
        learned: "Every telemetry tool rebuilds the same adapter for each game.",
      },
    },
    {
      date: "2026-12-14",
      pt: {
        title: "Versão 1.0.0",
        delivered: "Histórico em SQLite, API local, painel no navegador e kits para Python e TypeScript saem juntos.",
        measured: "Testes automáticos no Windows, no Linux e no macOS.",
      },
      en: {
        title: "Version 1.0.0",
        delivered: "SQLite history, a local API, a browser dashboard and kits for Python and TypeScript ship together.",
        measured: "Automated tests on Windows, Linux and macOS.",
      },
    },
    {
      date: "2026-12-17",
      pt: {
        title: "Kalmetra Care",
        delivered: "O módulo de acessibilidade transforma a telemetria em avisos por som e na tela, ajustados por pessoa.",
        measured: "Cerca de 6% de um núcleo com avisos e 2% sem eles, sem perder pacotes.",
      },
      en: {
        title: "Kalmetra Care",
        delivered: "The accessibility module turns telemetry into alerts by sound and on screen, adjusted by each person.",
        measured: "About 6% of one core with alerts and 2% without them, with no packets lost.",
      },
    },
    {
      date: "2026-12-18",
      pt: {
        title: "Reenvio de sessões gravadas",
        delivered: "A versão 1.2.0 reenvia uma sessão gravada, para testar outros programas sem o jogo aberto.",
      },
      en: {
        title: "Replay of recorded sessions",
        delivered: "Version 1.2.0 sends a recorded session again, to test other programs without the game running.",
      },
    },
    {
      planned: true,
      pt: {
        title: "Outros jogos de corrida",
        delivered: "Cada novo simulador entra como um módulo separado, atrás da mesma interface.",
      },
      en: {
        title: "Other racing games",
        delivered: "Each new simulator comes in as a separate module, behind the same interface.",
      },
    },
    {
      planned: true,
      pt: { title: "Outros idiomas", delivered: "Novos idiomas entram por arquivos de idioma." },
      en: { title: "Other languages", delivered: "New languages come in through language files." },
    },
  ],
  pt: {
    name: "Kalmetra",
    search: {
      title: "Kalmetra: plataforma aberta de telemetria de jogos",
      description: "Plataforma aberta de telemetria de jogos, com API REST, SDKs em Python e TypeScript, replay determinístico e um módulo dedicado à acessibilidade.",
    },
    tag: "Telemetria aberta",
    brief: "API REST, SDKs em Python e TypeScript e replay determinístico. Um modelo único reduz a integração de N vezes M para N mais M adaptadores.",
    lead: "Plataforma aberta de engenharia de telemetria, com replay determinístico e um módulo dedicado à acessibilidade.",
    cover: "Página do Kalmetra com o painel de telemetria",
    facts: [
      { value: "API REST", label: "para qualquer programa" },
      { value: "2+ SDKs", label: "Python e TypeScript" },
      { value: "N + M", label: "adaptadores, em vez de N × M" },
      { value: "2%", label: "de um núcleo do processador ao gravar" },
    ],
    how: "O Kalmetra recebe a telemetria que o jogo publica, grava cada sessão em formato documentado e organiza o histórico. Outros programas leem sessões, voltas e setores por uma API local, por kits ou direto nos arquivos. O módulo Kalmetra Care transforma os mesmos dados em avisos por som e na tela. No Ultimate Apex, as sessões gravadas alimentam o Drive Engine, que analisa e aprende com elas.",
    use: [
      "Ferramentas de análise, treino e overlay",
      "Ligas e treinadores que precisam do histórico",
      "Avisos acessíveis para quem dirige",
      "Teste de programas sem o jogo aberto",
    ],
  },
  en: {
    name: "Kalmetra",
    search: {
      title: "Kalmetra: open platform for game telemetry",
      description: "Open platform for game telemetry, with a REST API, Python and TypeScript SDKs, deterministic replay and a module dedicated to accessibility.",
    },
    tag: "Open telemetry",
    brief: "REST API, Python and TypeScript SDKs and deterministic replay. A single model cuts integration from N times M down to N plus M adapters.",
    lead: "Open telemetry engineering platform, with deterministic replay and a module dedicated to accessibility.",
    cover: "Kalmetra page with the telemetry dashboard",
    facts: [
      { value: "REST API", label: "for any program" },
      { value: "2+ SDKs", label: "Python and TypeScript" },
      { value: "N + M", label: "adapters, instead of N × M" },
      { value: "2%", label: "of one processor core while recording" },
    ],
    how: "Kalmetra receives the telemetry the game publishes, records each session in a documented format and organizes the history. Other programs read sessions, laps and sectors through a local API, through kits or straight from the files. The Kalmetra Care module turns the same data into alerts by sound and on screen. In Ultimate Apex, the recorded sessions feed Drive Engine, which analyzes and learns from them.",
    use: [
      "Analysis, training and overlay tools",
      "Leagues and coaches that need the history",
      "Accessible alerts for drivers",
      "Testing programs without the game running",
    ],
  },
};

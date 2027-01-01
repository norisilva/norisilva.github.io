import { ENGINE } from "../engine.mjs";

const COMMUNITY_SITE = "https://norisilva.github.io/open-apex-ai/";
const COMMUNITY_REPOSITORY = "openapex";
const COMMUNITY_STACK = ["Python", "Tkinter", "Playwright", "Beautiful Soup", "PyInstaller"];
const COMPLETE_STACK = ["Python", "Qt Quick", "React", "TypeScript", "ZeroMQ", "Socket.IO", "Pydantic", "NumPy", "MCP"];

export default {
  slug: "ultimate-apex",
  site: COMMUNITY_SITE,
  area: "products",
  history: [
    {
      date: "2026-08-01",
      pt: {
        title: "OpenApex 2.0",
        delivered: "A edição comunitária traz previsão de desgaste de pneus e configuração do carro por pista, em janelas sobre o jogo.",
        measured: "Interface em 6+ idiomas.",
        learned: "Sem esperar a calibração inicial, a primeira volta corrompia a estatística de desgaste.",
      },
      en: {
        title: "OpenApex 2.0",
        delivered: "The community edition brings tire wear prediction and car setup by track, in windows over the game.",
        measured: "Interface in 6+ languages.",
        learned: "Without waiting for the initial calibration, the first lap corrupted the wear statistics.",
      },
    },
    {
      date: "2026-08-09",
      pt: {
        title: "Avisos por voz e tela",
        delivered: "Uma nova geração, voltada à acessibilidade motora, diz a ação por voz e repete o aviso na tela.",
        learned: "Um som isolado avisava que algo mudou, mas não dizia o que fazer.",
      },
      en: {
        title: "Voice and screen alerts",
        delivered: "A new generation, focused on motor accessibility, speaks the action and repeats the alert on screen.",
        learned: "A single tone signalled that something had changed, but not what to do.",
      },
    },
    {
      date: "2026-11-29",
      pt: {
        title: "Análise de volta acessível",
        delivered: "Uma página reúne as voltas do piloto, o mapa da pista e uma frase por curva, com uso pelo teclado.",
        learned: "A informação existia, mas a carga visual barrava quem tem baixa visão ou usa leitor de tela.",
      },
      en: {
        title: "Accessible lap analysis",
        delivered: "One page gathers the driver's laps, the track map and a sentence per corner, usable by keyboard.",
        learned: "The information existed, but the visual load shut out people with low vision or screen readers.",
      },
    },
    {
      date: "2026-12-20",
      pt: {
        title: "Informação na hora certa",
        delivered: "As janelas aparecem quando importam, e o estado do carro surge em texto e símbolo, não só em cor.",
        learned: "Quem não distingue cores ficava sem a informação, e janelas fixas aumentavam a carga visual.",
      },
      en: {
        title: "Information at the right time",
        delivered: "Windows appear when they matter, and the car's state shows as text and symbol, not only color.",
        learned: "People who cannot tell colors apart missed the information, and fixed windows added visual load.",
      },
    },
  ],
  pt: {
    name: "Ultimate Apex\u00a0· OpenApex",
    search: {
      title: "Ultimate Apex e OpenApex: telemetria para simulador",
      description: "Telemetria, voz e acessibilidade para quem corre em simulador. OpenApex, a edição comunitária, e Ultimate Apex, a completa, com motor de decisão próprio.",
    },
    tag: "Assistente de corrida em duas edições",
    siteLabel: "Visitar o OpenApex",
    brief: "Telemetria, voz e acessibilidade para quem corre em simulador. Uma edição para a comunidade e uma completa, com motor de decisão próprio.",
    lead: "Telemetria, voz e acessibilidade para quem corre em simulador. Uma edição para a comunidade e uma completa, com motor de decisão próprio.",
    cover: "Página do OpenApex com a proposta do produto",
    facts: [
      { value: "6+", label: "idiomas no OpenApex" },
      { value: "3+", label: "jogos lidos pelo Ultimate Apex, F1\u00a023, F1\u00a024 e F1\u00a025" },
      { value: "3+", label: "formas de aviso no Ultimate Apex, texto, sinal visual e som" },
    ],
    parts: {
      title: "Duas edições",
      lede: "A mesma causa em dois produtos, com públicos e tecnologias diferentes.",
      items: [
        {
          title: "OpenApex",
          tag: "Edição comunitária",
          summary: "Um aplicativo leve para Windows, com suporte a F1\u00a024 e F1\u00a025.",
          points: [
            "Previsão de desgaste dos pneus e da janela de parada",
            "Configuração do carro por pista, em janela sobre o jogo",
            "Ajuste de estabilidade para quem joga com controle",
          ],
          stack: COMMUNITY_STACK,
          site: COMMUNITY_SITE,
          repository: COMMUNITY_REPOSITORY,
        },
        {
          title: "Ultimate Apex",
          tag: "Edição completa, código fechado",
          summary: "Uma plataforma em ciclo: a pessoa corre, o Kalmetra grava, o Drive Engine analisa e aprende.",
          points: [
            "Engenheiro por voz em português e inglês",
            "Estilo de pilotagem por pista, com traçado, frenagem, marcha e bateria",
            "Análise de volta com mapa, gráficos e uma frase por curva",
            "Perfis para necessidades motoras, visuais, auditivas e de atenção",
            "Telemetria ao vivo para assistentes de IA, por MCP",
          ],
          stack: COMPLETE_STACK,
          site: null,
        },
      ],
      engine: {
        summary: "O motor de decisão do Ultimate Apex, com o add-on da Fórmula 1. Calcula quando e por qual canal avisar cada piloto, a partir da física do carro e do tempo de reação.",
        link: { slug: ENGINE.slug, label: "Conhecer o motor" },
      },
    },
    how: "O jogo publica a telemetria, e cada edição a transforma em informação útil para quem pilota. O OpenApex faz isso em um único aplicativo. O Ultimate Apex separa captura, análise, janelas e painel em processos independentes e supervisionados. O Kalmetra grava as sessões. O Drive Engine responde pelas decisões e aprende com o que foi gravado.",
    use: [
      "Pilotos de simulador com baixa visão",
      "Pilotos com limitação motora",
      "Quem joga com controle em vez de volante",
      "Planejamento de paradas pelo desgaste dos pneus",
    ],
  },
  en: {
    name: "Ultimate Apex\u00a0· OpenApex",
    search: {
      title: "Ultimate Apex and OpenApex: sim racing telemetry",
      description: "Telemetry, voice and accessibility for sim racers. OpenApex, the community edition, and Ultimate Apex, the complete one, with its own decision engine.",
    },
    tag: "Race assistant in two editions",
    siteLabel: "Visit OpenApex",
    brief: "Telemetry, voice and accessibility for sim racers. One edition for the community and a complete one, with its own decision engine.",
    lead: "Telemetry, voice and accessibility for sim racers. One edition for the community and a complete one, with its own decision engine.",
    cover: "OpenApex page with the product's proposition",
    facts: [
      { value: "6+", label: "languages in OpenApex" },
      { value: "3+", label: "games read by Ultimate Apex, F1\u00a023, F1\u00a024 and F1\u00a025" },
      { value: "3+", label: "alert forms in Ultimate Apex, text, visual signal and sound" },
    ],
    parts: {
      title: "Two editions",
      lede: "The same cause in two products, with different audiences and technologies.",
      items: [
        {
          title: "OpenApex",
          tag: "Community edition",
          summary: "A lightweight Windows application for F1\u00a024 and F1\u00a025.",
          points: [
            "Prediction of tire wear and of the pit window",
            "Car setup by track, in a window over the game",
            "Stability tuning for people who play with a gamepad",
          ],
          stack: COMMUNITY_STACK,
          site: COMMUNITY_SITE,
          repository: COMMUNITY_REPOSITORY,
        },
        {
          title: "Ultimate Apex",
          tag: "Complete edition, closed source",
          summary: "A platform that works as a cycle: the person races, Kalmetra records, Drive Engine analyzes and learns.",
          points: [
            "Voice engineer in Portuguese and English",
            "Driving style by track, with line, braking, gears and battery",
            "Lap analysis with map, charts and a sentence per corner",
            "Profiles for motor, visual, hearing and attention needs",
            "Live telemetry for AI assistants, through MCP",
          ],
          stack: COMPLETE_STACK,
          site: null,
        },
      ],
      engine: {
        summary: "The decision engine of Ultimate Apex, with the Formula 1 add-on. It computes when and through which channel to alert each driver, from the physics of the car and the reaction time.",
        link: { slug: ENGINE.slug, label: "Meet the engine" },
      },
    },
    how: "The game publishes the telemetry, and each edition turns it into useful information for the driver. OpenApex does it in a single application. Ultimate Apex splits capture, analysis, windows and dashboard into independent, supervised processes. Kalmetra records the sessions. Drive Engine is responsible for the decisions and learns from what was recorded.",
    use: [
      "Sim drivers with low vision",
      "Drivers with motor limitations",
      "People who play with a gamepad instead of a wheel",
      "Pit stop planning based on tire wear",
    ],
  },
};

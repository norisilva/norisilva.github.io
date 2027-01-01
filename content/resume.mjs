import { ENGINE } from "./engine.mjs";
import { EXTERNAL } from "./links.mjs";
import pt from "./pt.mjs";

const CONDENSED = {
  DSSistemas: "ERPs com 5+ milhões de linhas e parceria oficial da AWS.",
  "Data Solution": "CMS autoral, nuvem própria e ERPs registrados no INPI.",
};

const roles = pt.career.roles.map(({ period, company, role, summary }) => ({ period, company, role, summary: CONDENSED[company] ?? summary }));

export default {
  path: "/curriculo/",
  description: "Trajetória, liderança, tecnologias, formação e certificações em uma página.",
  role: roles[0].role,
  intro: "Mais de duas décadas entre saúde, Banco Central e grandes bancos. Lidero times, cuido da arquitetura e pesquiso como unir pessoas e IA.",
  invitation: "Conheça meu portfólio:",
  place: "Residência em Belo Horizonte e Uberlândia, MG",
  print: { visual: "Salvar em PDF", plain: "Versão para papel" },
  facts: [
    { value: "20+", label: "anos em tecnologia" },
    { value: "35+", label: "projetos corporativos nos últimos 5+\u00a0anos" },
    { value: "7+", label: "motores de decisão, 2+ como tech lead" },
    { value: "2003", label: "início na comunidade, com aulas e mentoria" },
  ],
  career: { title: pt.career.title, roles },
  journey: [
    {
      title: "Pesquisa e produtos próprios",
      items: [
        { name: "squad-engine", summary: "motor de squads, ago. 2026." },
        { name: "Vic Squad Builder", summary: "evolução do motor, ago. 2026." },
        { name: "Norwright", summary: "evolução da Vic, dez. 2026, em 8+\u00a0projetos." },
        { name: "Kalmetra", summary: "plataforma de telemetria de jogos." },
        { name: "Ultimate Apex e OpenApex", summary: "telemetria com acessibilidade." },
        { name: ENGINE.name, summary: "motor de decisão para rotas." },
      ],
    },
    {
      title: "Formação",
      items: [
        { name: "Análise e Desenvolvimento de Sistemas", summary: "Estácio, 2018." },
        { name: "Extensão em Astronomia", summary: "UFSC, 2022." },
      ],
    },
  ],
  strengths: [
    {
      title: "Como eu lidero",
      items: [
        { name: "Conhecimento compartilhado", summary: "nenhuma informação presa em uma só pessoa." },
        { name: "Times que se completam", summary: "produto, arquitetura, qualidade e operação na mesma conversa." },
        { name: "Liderança que forma", summary: "cada pessoa cresce até conseguir ensinar a próxima." },
      ],
    },
    {
      title: "Tecnologias",
      items: [
        { name: "Linguagens", summary: "Java 17, 21 e 25+, Python, Node.js, TypeScript +" },
        { name: "Arquitetura", summary: "DDD, hexagonal, eventos +" },
        { name: "Nuvem e dados", summary: "AWS, Azure, Kafka, Redis, MongoDB, SQL Server +" },
        { name: "Operação", summary: "SRE, Dynatrace, Grafana, Prometheus, TDD, BDD +" },
        { name: "IA", summary: "times agênticos, MCP, pesquisa própria +" },
      ],
    },
    {
      title: "Certificações",
      items: [
        { name: "Itaú Unibanco", summary: "Arquitetura de Soluções Expert e API Owner Practitioner, 2024. Privacy Champion, 2023. Security Champion, 2022." },
        { name: "HackerRank", summary: "Software Engineer, 2025." },
      ],
    },
    {
      title: "Livro, ensino e comunidade",
      items: [
        { name: "Building Blocks com IA", summary: "livro autoral, 226 páginas.", url: EXTERNAL.book },
        { name: "Mentoria gratuita", summary: "voluntária, desde 2022." },
        { name: "Palestras", summary: "Arquitetura como Código, Java Streams e Clean Code." },
        { name: "Aulas profissionalizantes", summary: "PHP, Java e web design, de 2011 a 2013." },
      ],
    },
  ],
};

import carePulseHub from "./repositories/carepulse-hub.mjs";
import dataPlatform from "./repositories/data-platform.mjs";
import evolutionaryArchitecture from "./repositories/evolutionary-architecture.mjs";
import javaStreams from "./repositories/java-streams.mjs";
import kalmetra from "./repositories/kalmetra.mjs";
import openApex from "./repositories/openapex.mjs";
import squadEngine from "./repositories/squad-engine.mjs";
import tychoscope from "./repositories/tychoscope.mjs";
import vicSquadBuilder from "./repositories/vic-squad-builder.mjs";

export const EVOLUTIONARY_ARCHITECTURE = "evolutionary-architecture";

export const REPOSITORIES = Object.freeze({
  [EVOLUTIONARY_ARCHITECTURE]: evolutionaryArchitecture,
  "vic-squad-builder": vicSquadBuilder,
  "squad-engine": squadEngine,
  kalmetra,
  openapex: openApex,
  tychoscope,
  "data-platform": dataPlatform,
  "carepulse-hub": carePulseHub,
  "java-streams": javaStreams,
});

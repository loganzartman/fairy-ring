// self-contained module for CDN use.
// loading this module registers <fairy-ring> and <fairy-frame>.
import { define as defineFairyRing } from "./element/fairy-ring";
import { define as defineFairyFrame } from "./element/fairy-frame";

defineFairyRing();
defineFairyFrame();

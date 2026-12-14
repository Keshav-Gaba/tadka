/** Dev probe: run the whole pipeline with event timestamps. Usage: ... scripts/probe-pipeline.mts <videoId> */
import { runPipeline } from "@/lib/pipeline/run";
const t0 = Date.now();
await runPipeline(`https://www.youtube.com/watch?v=${process.argv[2]}`, (e) => console.log(((Date.now() - t0) / 1000).toFixed(1) + "s", JSON.stringify(e)));

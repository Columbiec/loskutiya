import { parentPort, workerData } from "node:worker_threads";
import { batch } from "./stats";
parentPort!.postMessage(
  batch(workerData.kind, workerData.runs, workerData.seed, workerData.start),
);

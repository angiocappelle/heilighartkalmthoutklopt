import { r as __exportAll } from "../_runtime.mjs";
import { t as __exportAll$1 } from "./rolldown-runtime-D7D4PA-g.mjs";
import { AsyncLocalStorage } from "node:async_hooks";
//#region node_modules/.nitro/vite/services/ssr/assets/lane.server-Pu8V1hit.js
var lane_server_Pu8V1hit_exports = /* @__PURE__ */ __exportAll({
	n: () => lane_server_exports,
	t: () => examLaneOpen
});
var lane_server_exports = /* @__PURE__ */ __exportAll$1({
	examLaneOpen: () => examLaneOpen,
	runExamLane: () => runExamLane
});
var lane = new AsyncLocalStorage();
/** Alleen rond toets-, reken- en herstelverzoeken van een deelnemer. */
function runExamLane(fn) {
	return lane.run({ allow: true }, fn);
}
function examLaneOpen() {
	return lane.getStore()?.allow === true;
}
//#endregion
export { lane_server_Pu8V1hit_exports as n, examLaneOpen as t };

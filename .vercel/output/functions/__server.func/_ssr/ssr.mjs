import { r as __exportAll } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as getResponse, r as requestHandler } from "./server-TjgiaaNb.mjs";
import { A as toCrossJSONStream, B as invariant, D as fromJSON, F as resolveManifestAssetLink, I as resolveManifestCssLink, K as isRedirect, L as waitForReason, N as getScriptPreloadAttrs, P as getStylesheetHref, R as _getRenderedMatches, U as isDangerousProtocol, W as isPromise, X as isNotFound, Y as rootRouteId, a as isSsrResponse, c as stripSsrResponseBody, i as disposeSsrResponse, k as toCrossJSONAsync, m as RouterProvider, n as bindSsrResponseToRequest, o as normalizeSsrResponse, q as parseRedirect, r as defineHandlerCallback, s as replaceSsrResponse, t as renderRouterToStream, z as executeRewriteInput } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as createServerHistory } from "../_libs/tanstack__history.mjs";
import { a as defaultSerovalDeserializerPlugins, i as createRawStreamRPCPlugin, n as attachRouterServerSsrUtils, o as makeSerovalPlugin, r as getNormalizedURL, s as createSerializationAdapter, t as mergeHeaders } from "../_libs/@tanstack/router-core+[...].mjs";
import { AsyncLocalStorage } from "node:async_hooks";
//#region node_modules/.nitro/vite/services/ssr/index.js
var ssr_exports = /* @__PURE__ */ __exportAll({
	createServerEntry: () => createServerEntry,
	default: () => server_default,
	i: () => getServerFnById,
	n: () => createServerFn,
	r: () => TSS_SERVER_FUNCTION,
	t: () => createMiddleware
});
require_react();
var import_jsx_runtime = require_jsx_runtime();
function StartServer(props) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RouterProvider, { router: props.router });
}
var defaultStreamHandler = defineHandlerCallback(({ request, router, responseHeaders }) => renderRouterToStream({
	request,
	router,
	responseHeaders,
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StartServer, { router })
}));
var HEADERS = { TSS_SHELL: "X-TSS_SHELL" };
/**
* @description Returns the router manifest data that should be sent to the client.
* This includes only the assets and preloads for the current route and any
* special assets that are needed for the client. It does not include relationships
* between routes or any other data that is not needed for the client.
*
* @param matchedRoutes - In dev mode, the matched routes are used to build
* the dev styles URL for route-scoped CSS collection.
*/
async function getStartManifest(matchedRoutes) {
	const { tsrStartManifest } = await import("../_tanstack-start-manifest_v-B8eH-7rU.mjs");
	const startManifest = tsrStartManifest();
	let routes = startManifest.routes;
	routes[rootRouteId];
	const manifestRoutes = {};
	for (const k in routes) {
		const v = routes[k];
		const result = {};
		if (v.preloads && v.preloads.length > 0) result.preloads = v.preloads;
		if (v.scripts && v.scripts.length > 0) result.scripts = v.scripts;
		if (v.css?.length) result.css = v.css;
		if (result.preloads || result.scripts || result.css) manifestRoutes[k] = result;
	}
	return {
		...startManifest.scriptFormat ? { scriptFormat: startManifest.scriptFormat } : {},
		...startManifest.inlineCss ? { inlineCss: startManifest.inlineCss } : {},
		routes: manifestRoutes
	};
}
var manifest = {
	"0045f6f218c0a5c1436617dc8bce91dbc884abeaaeafe8d5d2095e94063f1828": {
		functionName: "getScoreBook_createServerFn_handler",
		importer: () => import("./api-BRzbNnwi.mjs")
	},
	"0434612085fe8be815653755a033795e55a312b9344831d54f2379f4f2c5bec0": {
		functionName: "sendJoinRequest_createServerFn_handler",
		importer: () => import("./api-t4KLIjda.mjs")
	},
	"04a293beda65bcf3beb2fdc74ededc81aa72d36649510c6cd76b09d909766e42": {
		functionName: "getArchive_createServerFn_handler",
		importer: () => import("./api-1d7N5skl.mjs")
	},
	"059c7362488adc8c9e4d2f10e1a4fc6689d95305339279f8f0f60e3fc06c17e7": {
		functionName: "importTeachers_createServerFn_handler",
		importer: () => import("./api-DRUkV9p-.mjs")
	},
	"05a1aeceb8531eef4280b0e0736fa460536d2d024e19781775f448d381dc9b47": {
		functionName: "saveScoreRule_createServerFn_handler",
		importer: () => import("./api-BRzbNnwi.mjs")
	},
	"065129b1e162b894afabe48876ffb2b5e91a0de6dbde113dea1badd229d96f7d": {
		functionName: "listParents_createServerFn_handler",
		importer: () => import("./api-C3hR6D4m.mjs")
	},
	"0652ac6f87646cc4a64092fddc9cb8fec7544609f368fba321e4fdde2ea0e934": {
		functionName: "getStaff_createServerFn_handler",
		importer: () => import("./api-DRUkV9p-.mjs")
	},
	"0705d5a988734e566e59a9c53154935125bc6aa014ad5ac4ccd52e2f14a3beb1": {
		functionName: "getPasswordDue_createServerFn_handler",
		importer: () => import("./api-t4KLIjda.mjs")
	},
	"08ae8d544252746345a1179d1a5a4d3b4d8c468101b9a8ac0addce6a01a169c7": {
		functionName: "setFirstPassword_createServerFn_handler",
		importer: () => import("./api-t4KLIjda.mjs")
	},
	"0a42de0817a0c5213fd9e179898d9def0e4eab301334c1def6645f15fdb1a0cb": {
		functionName: "addMySubject_createServerFn_handler",
		importer: () => import("./assign-DNrPNMFI.mjs")
	},
	"0b93f6a777fbba974d7a0758e7398bcaee28249eab08ce1c7be93ba91c016c1f": {
		functionName: "saveQuiz_createServerFn_handler",
		importer: () => import("./api-DYIFrEa1.mjs")
	},
	"0bb0125b8237b28e15ae0816c07855d0d7e296e65228715dc8dec9f52b3940b3": {
		functionName: "reviewTask_createServerFn_handler",
		importer: () => import("./api-DYIFrEa1.mjs")
	},
	"0e56bf9d7d3cd9d295faba951f132a2cbd56fb0a6e9dd9fd45d7c541f553f6ae": {
		functionName: "saveCareNote_createServerFn_handler",
		importer: () => import("./api-CNYp1hk7.mjs")
	},
	"0ea7044b28dd0d3b18559a184188ae0622238ab728562e211fe34eb850d74f12": {
		functionName: "saveBookable_createServerFn_handler",
		importer: () => import("./api-7iwWBlcG.mjs")
	},
	"0f56e426590b400c0d644d9feadc4bc4644b4a8287c299d59fde4d612cb80343": {
		functionName: "getDirectory_createServerFn_handler",
		importer: () => import("./api-D_FertG3.mjs")
	},
	"1026037009e261c9b9de3dce98a7c1d900700f19d3eaac6210771a519a3906ad": {
		functionName: "getSmartschoolSettings_createServerFn_handler",
		importer: () => import("./api-CA8_9eUm.mjs")
	},
	"10c5f9cb21b0e6edb74a56a7dea24d4f97d4f69b4cf0a896e09aececd1e41c80": {
		functionName: "setFlag_createServerFn_handler",
		importer: () => import("./api-D_FertG3.mjs")
	},
	"122ab55369cec47221f5f35f18d4fe3c730655ab677430504a5a563b3984aee8": {
		functionName: "saveSmartschoolSettings_createServerFn_handler",
		importer: () => import("./api-CA8_9eUm.mjs")
	},
	"1269155f72b3afa3cf7ca05691af4a6afc4c96752b5401b38370d30742afc413": {
		functionName: "startNextYear_createServerFn_handler",
		importer: () => import("./api-1d7N5skl.mjs")
	},
	"126f84c782854ada497851f7505ce8944e1e9db9fab530f232f5f1337a7158a9": {
		functionName: "saveSettings_createServerFn_handler",
		importer: () => import("./api-C3hR6D4m.mjs")
	},
	"143457112bc93ed08282333825cc03c7bd34dff3dde7bd1da2364a3c2dc64320": {
		functionName: "getMyCourses_createServerFn_handler",
		importer: () => import("./api-DYIFrEa1.mjs")
	},
	"15f435befc46ac405da3e075def41072c18e4bc475b8b2f169af988f4d74c9e7": {
		functionName: "deleteAssessment_createServerFn_handler",
		importer: () => import("./api-DwIXFA6A.mjs")
	},
	"163d0aa158c11488b2f31d3158cb1d986a2d09e4d8ded90ca856a00dae0741f3": {
		functionName: "savePeriod_createServerFn_handler",
		importer: () => import("./api-BRzbNnwi.mjs")
	},
	"177b393e8714f03f4c7d17cb2959d2e9ed6a159970beeab9bf883e4d1a4a34b9": {
		functionName: "saveNextStudent_createServerFn_handler",
		importer: () => import("./api-1d7N5skl.mjs")
	},
	"17b1aa0c14b81e8df3b524906a87497c2f72971c25d21b524df034a8bc502952": {
		functionName: "saveMeeting_createServerFn_handler",
		importer: () => import("./api-DwIXFA6A.mjs")
	},
	"192182b0fc14e61da2ff30da70ce922078bd1c4fda1c491463b8703d885e416a": {
		functionName: "saveReportPhrase_createServerFn_handler",
		importer: () => import("./api-D1v7nMKj.mjs")
	},
	"1a8af6c1095992ba2195ac66c2c888ee90aece4ea5124af8e393ab5a20cf1b26": {
		functionName: "setItemGoals_createServerFn_handler",
		importer: () => import("./api-CJNocnw0.mjs")
	},
	"1abb2c8455228c6e19830e764631e72445a5e99f80f5615d59923e75af3247ad": {
		functionName: "deleteNextClass_createServerFn_handler",
		importer: () => import("./api-1d7N5skl.mjs")
	},
	"1b27cf7ad340ead079575b1c6877b5f002cb8c82fb74a50c360e8396675ba0d4": {
		functionName: "askPause_createServerFn_handler",
		importer: () => import("./api-7IXNciHq.mjs")
	},
	"1b3a9a46a69abf82c2851f8e0e78277b0576b0c3432d5db97f946ef0c656b178": {
		functionName: "shiftWeekBoard_createServerFn_handler",
		importer: () => import("./edit-api-COrw6hSl.mjs")
	},
	"1ce4a4c99acf9835e8852fab30a9899ada4c98c39e7f43941a6e500dc2d3423c": {
		functionName: "getOwnPlan_createServerFn_handler",
		importer: () => import("./api-DwIXFA6A.mjs")
	},
	"1d44cd6449c1dba3bbff23ac4ab6c989bcd0ef24e9964ac70ce589f3c6093fc4": {
		functionName: "removeBookable_createServerFn_handler",
		importer: () => import("./api-7iwWBlcG.mjs")
	},
	"1d7f8cbc719571d9682f405a3cdb826cecc12396344a189caddc4ef2630b1b96": {
		functionName: "saveIncident_createServerFn_handler",
		importer: () => import("./api-CNYp1hk7.mjs")
	},
	"1e7e841977d2a6d474d89ca0f668a61d38377ca8aae9b80ea42e2130fa0a9b02": {
		functionName: "saveMyNotices_createServerFn_handler",
		importer: () => import("./notice-desk-B4rB83NO.mjs")
	},
	"20249626e4103ae64708402053d837f3fb8243ff01ed56aeb37bb9274370dd65": {
		functionName: "dropMySubject_createServerFn_handler",
		importer: () => import("./assign-DNrPNMFI.mjs")
	},
	"20d6797ae9a8b626fb41de131ba452311b6f536738b07dc1629d050a125b7240": {
		functionName: "loadDemoSchool_createServerFn_handler",
		importer: () => import("./api-DscNuzUM.mjs")
	},
	"21b6dd4371e30e55d4c8321e6309740fd0fdee5c72a3338863c2fb58b7fb8f06": {
		functionName: "readJoinTicket_createServerFn_handler",
		importer: () => import("./api-t4KLIjda.mjs")
	},
	"21eae7c464273c4271f51aeb4a995cf32141fdc399c4dea1cc7a2eeab0ddf571": {
		functionName: "saveCourseFile_createServerFn_handler",
		importer: () => import("./api-DYIFrEa1.mjs")
	},
	"23819b6cdae8d3b2c55e33a07d87beb569193498d441ec8cee8aab94be97115a": {
		functionName: "removeMailGroup_createServerFn_handler",
		importer: () => import("./api-D_FertG3.mjs")
	},
	"249c845c0a4ce3a1c1c658519d0a228c723f3b2e231bb33c34b3fd5a4302ee16": {
		functionName: "sendMessage_createServerFn_handler",
		importer: () => import("./api-D_FertG3.mjs")
	},
	"250867750fc8f75922adf8c507b995d75cbe9553895913c8a776fba3f905d118": {
		functionName: "saveClassRule_createServerFn_handler",
		importer: () => import("./books-J-rWRe6B.mjs")
	},
	"25a593c94bff3dd4402c31f9e4f275cd22ae0ab45b2fcdde57f83df01a955a1d": {
		functionName: "confirmMfa_createServerFn_handler",
		importer: () => import("./api-D7jtUARe.mjs")
	},
	"272450f6a618993c84afc3935075cd702853541abf698377e5b1cd84d94dec52": {
		functionName: "listMfaStaff_createServerFn_handler",
		importer: () => import("./api-D7jtUARe.mjs")
	},
	"2916572314944381032f4327bc5ce080ac4fb638b00aa22638c564f3e244c2a9": {
		functionName: "getDeliberation_createServerFn_handler",
		importer: () => import("./api-D1v7nMKj.mjs")
	},
	"2a3b27874e5868db75962e57d340db7f75f3817c4fb82e4c9b0028bdf1282843": {
		functionName: "askPasswordMail_createServerFn_handler",
		importer: () => import("./api-C3hR6D4m.mjs")
	},
	"2ba33d9343752daf51355157da76276009ceb67898d75b0079345cc165f75a9a": {
		functionName: "addMyClass_createServerFn_handler",
		importer: () => import("./assign-DNrPNMFI.mjs")
	},
	"2bd03ea7b1fe64e40a3214311ca215c39e6013d00dcf5f3ef66041c375655e06": {
		functionName: "carryLiveYear_createServerFn_handler",
		importer: () => import("./api-1d7N5skl.mjs")
	},
	"2c32044e938d2abbfd603de4b98305eba2f53e1867d459a55788f02fb45dbd35": {
		functionName: "mailEvening_createServerFn_handler",
		importer: () => import("./api-7IXNciHq.mjs")
	},
	"2d05c927533d6b94befd60a98d3428d2594a08803c7533411f53f7e011e375d9": {
		functionName: "setView_createServerFn_handler",
		importer: () => import("./api-DhF3Pa2R.mjs")
	},
	"3170870769350d70ca4b49a2589f94aaa008eaf7946c12beb0b0ef1518483727": {
		functionName: "getMessage_createServerFn_handler",
		importer: () => import("./api-D_FertG3.mjs")
	},
	"326117d25e9f675919cc7153ca703736afdc927bdfe2bb9c1e1290687c164e88": {
		functionName: "saveAssessment_createServerFn_handler",
		importer: () => import("./api-DwIXFA6A.mjs")
	},
	"32ded1c780027b75855dc4d2c7839c0de3e8fc83f9fd96c87537c3544d62090f": {
		functionName: "moveMessage_createServerFn_handler",
		importer: () => import("./api-D_FertG3.mjs")
	},
	"33480b1cfe56b5d7e64604aafe85bbe7d0763bf2d42464bb49cb75bf7e1c7e4f": {
		functionName: "refreshFeed_createServerFn_handler",
		importer: () => import("./api-DwIXFA6A.mjs")
	},
	"335bd359516eeeea50d7c7c24e3f0cefcdc53dce3cd94655b01f6dc3b297faca": {
		functionName: "listSheets_createServerFn_handler",
		importer: () => import("./api-CJNocnw0.mjs")
	},
	"33f4f00dd8110fe788becfdeb9fb435d5b7458c1ddcc540b9c132705bbeddcbb": {
		functionName: "placeNextStudent_createServerFn_handler",
		importer: () => import("./api-1d7N5skl.mjs")
	},
	"342cd45929694e028ec6769f7d0c17d179e605c3e6dbc12c73243a9324fb0c92": {
		functionName: "getSchoolDesk_createServerFn_handler",
		importer: () => import("./api-C3hR6D4m.mjs")
	},
	"3653ed6b11aa4bdd5299233106212c63970270d729c84a549f6b514cfd206b4e": {
		functionName: "saveSchoolNotices_createServerFn_handler",
		importer: () => import("./notice-desk-B4rB83NO.mjs")
	},
	"367bf5b23d053bfc2326b6481f2ad72fb5b5f53729926e7fb11a80a4dc583607": {
		functionName: "getAuditLog_createServerFn_handler",
		importer: () => import("./api-d7YnWDAG.mjs")
	},
	"36c5135c3476c23fc90a7937ac7cdfcf5e37a7d4e8e19a3b238adbdbb43c7277": {
		functionName: "getCoverage_createServerFn_handler",
		importer: () => import("./api-CJNocnw0.mjs")
	},
	"37eede859fe610ca8b5c0a8d47b4c3faa059bdffb0033875c0d0c6dfdb4f8a94": {
		functionName: "getStudentGuardians_createServerFn_handler",
		importer: () => import("./api-C3hR6D4m.mjs")
	},
	"39054c11305478f87a819d7c9f08cfb3cfe0c6a7d35d830f10c1aa1988abd5f9": {
		functionName: "getStartDashboard_createServerFn_handler",
		importer: () => import("./api-CCKzKF_n.mjs")
	},
	"3b2c8826adae0103a98b0ad4e4d152d7f83820e8483fee8683df196653bf7672": {
		functionName: "getMicrosoftSettings_createServerFn_handler",
		importer: () => import("./api-CiRtYEDN.mjs")
	},
	"3b8385fe8f81e598e9523081b0a139c7375e4d91e63f2419c6ff947c524ee8ab": {
		functionName: "saveCalcWorkspace_createServerFn_handler",
		importer: () => import("./api-BOdMVgUl.mjs")
	},
	"3cd2c34e39cd38c5657f73327c3ff3aca03ce3deacd81985cf651c1cd68675e3": {
		functionName: "getExamGate_createServerFn_handler",
		importer: () => import("./api-BIQ3sKuw.mjs")
	},
	"3dc9c1bc045cb27e71610d907295fe003580bc59f087baf50614545c28488efe": {
		functionName: "applyMailedCode_createServerFn_handler",
		importer: () => import("./api-C3hR6D4m.mjs")
	},
	"3fac203eab630e4c439583abebdedbbe4e6d25535496c60be31ee0ed5a56e62c": {
		functionName: "getFolderCounts_createServerFn_handler",
		importer: () => import("./api-D_FertG3.mjs")
	},
	"416411a78f2ed87f0d9a4db25db6ddd8494168b311b40abbcd94abc43fbe297d": {
		functionName: "getUnreadCount_createServerFn_handler",
		importer: () => import("./api-D_FertG3.mjs")
	},
	"4196a9074c6ce2fa07948153b788f3dd1630e6b86957a37590c4521aa5d69a71": {
		functionName: "assertReservationPage_createServerFn_handler",
		importer: () => import("./api-7iwWBlcG.mjs")
	},
	"41acceaaebcfa127f88db03973be9b597a858eecf055f3b6477d6b3a01dfd386": {
		functionName: "saveSheet_createServerFn_handler",
		importer: () => import("./api-CJNocnw0.mjs")
	},
	"430174958793bb7d7eee36995f67fe768ec7a9df0a4685917be20c4d81c20351": {
		functionName: "saveEvening_createServerFn_handler",
		importer: () => import("./api-7IXNciHq.mjs")
	},
	"4394f18f92da8e47c1140fc0b899e697a88ee6086e4950d3942dcf83e5f7f4c1": {
		functionName: "getDemoState_createServerFn_handler",
		importer: () => import("./api-DscNuzUM.mjs")
	},
	"43c4a5a5d49d8a9ea2b88ed1dd7e4075b6960eb374ea65e949bff6419caf3e7a": {
		functionName: "importGoals_createServerFn_handler",
		importer: () => import("./api-CJNocnw0.mjs")
	},
	"43efeb04080b4b09e1cc09d2aac3608f9e00a96f626819a236dcd7efc5641f3e": {
		functionName: "saveTeacher_createServerFn_handler",
		importer: () => import("./api-DRUkV9p-.mjs")
	},
	"451745a56bfa869ac6fd766038bdf29860b19c63a87d4597c7745b97860164ec": {
		functionName: "deleteAssessment_createServerFn_handler",
		importer: () => import("./api-BRzbNnwi.mjs")
	},
	"45be44b9bdb2efc33c130c889d837808fcbc9064db394f3c2f68da5879c54f03": {
		functionName: "saveAssignment_createServerFn_handler",
		importer: () => import("./api-DRUkV9p-.mjs")
	},
	"49a95bcfb7e2afccf5a939e87e82b6a34ce115526e8659f0f8e966bd14dd1003": {
		functionName: "goalFilters_createServerFn_handler",
		importer: () => import("./api-CJNocnw0.mjs")
	},
	"4a771238bf0e5c2ffcd6ee89021e1d90baadca8dc87760748574cd823f9b61aa": {
		functionName: "syncToolboxFile_createServerFn_handler",
		importer: () => import("./api-3WV_9mnh.mjs")
	},
	"4c92d6c7483fbd0756d9fa62500c2a243274ab284da9aa0b8f03b089ddc6960e": {
		functionName: "saveLesson_createServerFn_handler",
		importer: () => import("./api-DwIXFA6A.mjs")
	},
	"4cf845373e410d698a828ea22b732b7aa6a444866abc9119f603fea118d21bac": {
		functionName: "saveTicket_createServerFn_handler",
		importer: () => import("./api-7iwWBlcG.mjs")
	},
	"4d2951122d71287e63ca6def3c3fb38ca96ddcaa5846c3ba3bf477498e9ddf02": {
		functionName: "copyBookColumns_createServerFn_handler",
		importer: () => import("./books-J-rWRe6B.mjs")
	},
	"4e494221af899834e202ecde8ad4e9cec11741c3c4bbea00d5b777dcc7e4af0c": {
		functionName: "getRoster_createServerFn_handler",
		importer: () => import("./api-BI56hpmH.mjs")
	},
	"50940fac91de1d53faf3600e4dc8b92a1636e79e32ae7e6eeedca5b718f6d328": {
		functionName: "wipePassword_createServerFn_handler",
		importer: () => import("./api-C3hR6D4m.mjs")
	},
	"50a63920d8799422c32cc30943747cee316279fa743abea7a785b3117924421f": {
		functionName: "getExamHome_createServerFn_handler",
		importer: () => import("./api-BIQ3sKuw.mjs")
	},
	"50d130d7be1efd44e2fc22d18c5f89a1ab3108b7a752f33adebf81b6bdd0d448": {
		functionName: "saveClassTrack_createServerFn_handler",
		importer: () => import("./plans-api-DOpRBprr.mjs")
	},
	"50fdafd432bc0ad42647be068f904217fb891b6af0297c725b817a798a96616e": {
		functionName: "getItemGoals_createServerFn_handler",
		importer: () => import("./api-CJNocnw0.mjs")
	},
	"53a2833c0059d8512bdbad339b81ccd79506b4511cac1dca0f8fbd5b46423ad1": {
		functionName: "getNoticeDesk_createServerFn_handler",
		importer: () => import("./notice-desk-B4rB83NO.mjs")
	},
	"55a3fa37122c0f05ac692e9db0ecd790fa498d4204e3af4e5d0aa3be8eaa1c45": {
		functionName: "getPlannerTodos_createServerFn_handler",
		importer: () => import("./api-DwIXFA6A.mjs")
	},
	"56e30a6201987b84da7af3d0cbc72ea452284586aa5c1c0dfac921d2b06cdd26": {
		functionName: "saveGrade_createServerFn_handler",
		importer: () => import("./api-C3hR6D4m.mjs")
	},
	"57ac147f8f547d7ad8cf4ad26fb735cc15009e429142a08e34c41fae9370c597": {
		functionName: "deleteLessonNote_createServerFn_handler",
		importer: () => import("./api-DwIXFA6A.mjs")
	},
	"57e41738937e7fc780665230cce25126e0ebe3973a87ce4eec4ea1f5c63d89da": {
		functionName: "planPause_createServerFn_handler",
		importer: () => import("./api-7IXNciHq.mjs")
	},
	"57e67b5e9685cf8b7ad15b022392bd2e0fe30465509338b3b785b87caf171805": {
		functionName: "saveOwnPlan_createServerFn_handler",
		importer: () => import("./api-DwIXFA6A.mjs")
	},
	"5825b20140f4b18a5b69f874a3b94e4400d1e928c9a18721ab27bd571350c4c9": {
		functionName: "setYearReports_createServerFn_handler",
		importer: () => import("./api-D1v7nMKj.mjs")
	},
	"589675fb0df0bc30236f5f6b2b8f688966d6551e8e4d605c40cdc1fcea232f96": {
		functionName: "listAccessPeople_createServerFn_handler",
		importer: () => import("./api-C3hR6D4m.mjs")
	},
	"58aa1b81502471d87987775ae9d8f7d5996d2ae8e653e8943cdc173839f9775b": {
		functionName: "saveAbsenceNotice_createServerFn_handler",
		importer: () => import("./api-svEPfi7Y.mjs")
	},
	"58bf4dfef82d0ac7236edf3c91a75bfb6652c5c0b3a7539cc68eaa79ac13e45a": {
		functionName: "saveWeekBoard_createServerFn_handler",
		importer: () => import("./edit-api-COrw6hSl.mjs")
	},
	"58d8d69b6319701d2382912eb28cc22ac001c40aa960f63f9f936d3ef0331c1e": {
		functionName: "saveCareMeasure_createServerFn_handler",
		importer: () => import("./api-CNYp1hk7.mjs")
	},
	"5ab0d02592f2b1cccae9ad9d76719c9168c0c7d8ffd30ba9908b0accdf749a2b": {
		functionName: "getMailGroups_createServerFn_handler",
		importer: () => import("./api-D_FertG3.mjs")
	},
	"5b2240eaded7db8761c5665d24d168fda03c69d767cce932a544bdabe6d8cbe8": {
		functionName: "prepareReports_createServerFn_handler",
		importer: () => import("./api-D1v7nMKj.mjs")
	},
	"5bb03477c4bd032180f73921ed71b26ed72250eb53b1cee9e047bbc803a29f17": {
		functionName: "saveReportLayout_createServerFn_handler",
		importer: () => import("./api-D1v7nMKj.mjs")
	},
	"5c0b5f33dd563f1ec3a45d8bc34b2235527130079cd45288552bf446b13c49ab": {
		functionName: "linkParent_createServerFn_handler",
		importer: () => import("./api-C3hR6D4m.mjs")
	},
	"5c0f8296a83104e5992e5b0f7ef243e1a31824fd32469c9c4189c68187d28584": {
		functionName: "getMailConfirm_createServerFn_handler",
		importer: () => import("./api-C3hR6D4m.mjs")
	},
	"5ca605c5c329e9a2279c95e5483c48526c3dbc956dd2a70da7f36295e51b2673": {
		functionName: "setScoreRelease_createServerFn_handler",
		importer: () => import("./api-BRzbNnwi.mjs")
	},
	"5d9c15538a8cf418ef65475bd1c0fcb26db66d35b71d9ff3154ab25447bf1ba5": {
		functionName: "searchGoals_createServerFn_handler",
		importer: () => import("./api-CJNocnw0.mjs")
	},
	"5ebf585a6979f0a76c94a502b9249a0966771c5edba0dded3670b0bf78f18821": {
		functionName: "deleteCareNote_createServerFn_handler",
		importer: () => import("./api-CNYp1hk7.mjs")
	},
	"5f52b518ad1d64f0a4b63093a5242b88054804bd08714a0ae7f968e7c06fdeda": {
		functionName: "saveDeliberation_createServerFn_handler",
		importer: () => import("./api-D1v7nMKj.mjs")
	},
	"6073698c6e38cd9ce08d9f0d758934a7ae6ff4069038eaf0d413eb9fa439b9a9": {
		functionName: "removeOwnPlan_createServerFn_handler",
		importer: () => import("./api-DwIXFA6A.mjs")
	},
	"624c7414f5b6ea69647f37f52921ea88a3f530b56252eaa7851d63da3992f2e8": {
		functionName: "syncToolbox_createServerFn_handler",
		importer: () => import("./api-3WV_9mnh.mjs")
	},
	"627bcec8039cc6640987f0e997f35cb38f43d49b51877187b3fd75b5cfe28d52": {
		functionName: "refreshClassGroups_createServerFn_handler",
		importer: () => import("./api-D_FertG3.mjs")
	},
	"636688e1fdebdb67b5ae27b8ae1f1554e9bee626b644d4bc33865f54c7db97f8": {
		functionName: "getCourseRoom_createServerFn_handler",
		importer: () => import("./api-DYIFrEa1.mjs")
	},
	"6392a5318a201503b1e913d9b05b226afc83ebd9d3188c68b13071932697dcc4": {
		functionName: "getMailRules_createServerFn_handler",
		importer: () => import("./api-D_FertG3.mjs")
	},
	"63acf5667cb5107a6f59f2f1e44778a5508416b5c595552e9f83725e17e6f8ef": {
		functionName: "lessonPlanChoice_createServerFn_handler",
		importer: () => import("./plans-api-DOpRBprr.mjs")
	},
	"64192d56fae8f1d2bec2f070c2fe0f1eda503808eec08284d736ae87d843dece": {
		functionName: "removeHomeCard_createServerFn_handler",
		importer: () => import("./edit-api-COrw6hSl.mjs")
	},
	"64cba14e7630fb3734cdfc2cb9b90ee487d979c807d1c93d009dba1d9c2c33ca": {
		functionName: "verifyMfa_createServerFn_handler",
		importer: () => import("./api-D7jtUARe.mjs")
	},
	"65bb3519d66b9f492555992f1338589e2d5df015f8a2f905e444bf31da06ca95": {
		functionName: "getReservations_createServerFn_handler",
		importer: () => import("./api-7iwWBlcG.mjs")
	},
	"65db01d87a1d05838e13cc8d232e70ba22a93909cbaf15f0a1dcc58e3019d6b4": {
		functionName: "savePeriodMeta_createServerFn_handler",
		importer: () => import("./api-BRzbNnwi.mjs")
	},
	"65dd437d0698ef39f4e676183e4c8f5616d601c9b24fddaafb6ab60c67500ec1": {
		functionName: "setCourseFileWindow_createServerFn_handler",
		importer: () => import("./api-DYIFrEa1.mjs")
	},
	"67faade5164e38e066ff04d25609d66c85596db016ab19c8fa35e8a8ce099d6f": {
		functionName: "deleteClass_createServerFn_handler",
		importer: () => import("./api-BI56hpmH.mjs")
	},
	"695d163d824779d8937a31d981f2d56c8f50b5e1e3cc7c4ae2d09b923eafc098": {
		functionName: "saveScores_createServerFn_handler",
		importer: () => import("./api-BRzbNnwi.mjs")
	},
	"69c8e806fde76a8f79d852ac955e9499dc8ef18382df99cdf7a59156560ca6ed": {
		functionName: "getCurriculumDesk_createServerFn_handler",
		importer: () => import("./plans-api-DOpRBprr.mjs")
	},
	"6a669de229334decc9f5e6782712a773ef82053481a19076316c9e01f9ae6931": {
		functionName: "getNavBar_createServerFn_handler",
		importer: () => import("./nav-api-Zn6rXVLd.mjs")
	},
	"6aa6fa856276f13134fb3b9fca19ff3dd7c2000e042c98cef06a8a061be9452c": {
		functionName: "deleteTeachers_createServerFn_handler",
		importer: () => import("./api-DRUkV9p-.mjs")
	},
	"6ae1c9f32fcbe72fbe9d10b2633527eca6c43cfda1b6c9d02502a8da7a18423b": {
		functionName: "resendMailCode_createServerFn_handler",
		importer: () => import("./api-C3hR6D4m.mjs")
	},
	"6c00c8dc20b9adec03013a13645a507c9dee8aaae50bef2926bb889f653ef6ec": {
		functionName: "finishExam_createServerFn_handler",
		importer: () => import("./api-BIQ3sKuw.mjs")
	},
	"6cfb62b9d9bc5532f07479f7be0a25627831669ff1705ee88f1e3f401ea8ccb3": {
		functionName: "setMfaMode_createServerFn_handler",
		importer: () => import("./api-D7jtUARe.mjs")
	},
	"6dcaaaea3d93c5e46332edd1bae70e3efa0fec72f8691508e97b653e4ad9d3b3": {
		functionName: "getMfaStatus_createServerFn_handler",
		importer: () => import("./api-D7jtUARe.mjs")
	},
	"6ee5408081f8d75b4bf42f1b8f594d94060921afaaf724116ca0a64943e4a088": {
		functionName: "saveGuardians_createServerFn_handler",
		importer: () => import("./api-C3hR6D4m.mjs")
	},
	"6fe7ddeeaee599f6ec769b6a81c4249c87dac1a0d919cd9da8054265bf660db9": {
		functionName: "getSheet_createServerFn_handler",
		importer: () => import("./api-CJNocnw0.mjs")
	},
	"72dde1c796140d78023871cdf6a65dd6e728ca9d936f2b8c6d379178469f3e60": {
		functionName: "getScoreBookDesk_createServerFn_handler",
		importer: () => import("./books-J-rWRe6B.mjs")
	},
	"7320df881fd36c0436937ad9a14fd3b57df813e69e219f107ec2069c395f8cd4": {
		functionName: "disableMfa_createServerFn_handler",
		importer: () => import("./api-D7jtUARe.mjs")
	},
	"744394ea9432d0b8bdc46bc74e9efda63c997d7128572a5b52ff3bcb3114939f": {
		functionName: "commitCurriculumImport_createServerFn_handler",
		importer: () => import("./plans-api-DOpRBprr.mjs")
	},
	"7696d86777f274e32f59cbf9a69166f9c581b77421567444f183e371152d1019": {
		functionName: "replaceOwnerPassword_createServerFn_handler",
		importer: () => import("./api-D7jtUARe.mjs")
	},
	"77a12a05363c3ca63ccca5440fb6764f80d8db321306b053bff4cb800368b00b": {
		functionName: "saveLessonPack_createServerFn_handler",
		importer: () => import("./api-CJNocnw0.mjs")
	},
	"788875adc0d7862c2aaca33f31da315836944aeabc3168d6cf50935779bb6e97": {
		functionName: "saveHomeCard_createServerFn_handler",
		importer: () => import("./edit-api-COrw6hSl.mjs")
	},
	"78b559db890fb14e72a8eac42e4639deb99191b6a84cde7cebca2244be772ad4": {
		functionName: "createClass_createServerFn_handler",
		importer: () => import("./api-BI56hpmH.mjs")
	},
	"79fc62bf9ba2d22e99812425bffbbe7ba257c6d95e6fff32cf3b9f4557a727a2": {
		functionName: "getReportPrint_createServerFn_handler",
		importer: () => import("./api-D1v7nMKj.mjs")
	},
	"7a9ed525cf4a4b859999ce1312d35bdaf2b9c3e8c8d47b91f3368f3556161621": {
		functionName: "getFamilySwitch_createServerFn_handler",
		importer: () => import("./api-C3hR6D4m.mjs")
	},
	"7dfe5e59ad06098abc0cdc58aef180fac03d3e1b2548435822a3227982da8cda": {
		functionName: "saveClassComment_createServerFn_handler",
		importer: () => import("./api-D1v7nMKj.mjs")
	},
	"7e6900a1cc7902c69b9cf92632c0c1667a45d7c6c6d1cfcc9c8adfa5ea09d43b": {
		functionName: "deleteNextStudent_createServerFn_handler",
		importer: () => import("./api-1d7N5skl.mjs")
	},
	"7fdda6e5c51e3766525eea51681e375ac910ba6df44fa7ff7459e7514e10937e": {
		functionName: "allowJoin_createServerFn_handler",
		importer: () => import("./api-t4KLIjda.mjs")
	},
	"831726053f6146c496a5bd35241d95b31d79a09edc4b7e00d4081d618ccf63c7": {
		functionName: "startExam_createServerFn_handler",
		importer: () => import("./api-BIQ3sKuw.mjs")
	},
	"84116f8de60dc66ca7c2a8f7cb59acaec52d580cad40e0957f7526e4301bb497": {
		functionName: "getMicrosoftPlaces_createServerFn_handler",
		importer: () => import("./api-CiRtYEDN.mjs")
	},
	"848d6071f5f021677eaa42336aef47289aee1f5477540488c6377a703b45cc5d": {
		functionName: "saveAttendance_createServerFn_handler",
		importer: () => import("./api-svEPfi7Y.mjs")
	},
	"8583f20728689d226ccf09e2f32508a93340d2bd9f7610b47270f3bfe5162493": {
		functionName: "declinePause_createServerFn_handler",
		importer: () => import("./api-7IXNciHq.mjs")
	},
	"871ef2955935352fd57958525bd04d4614bef0e5ef870666fea3fd91d15644ed": {
		functionName: "attachSheet_createServerFn_handler",
		importer: () => import("./api-CJNocnw0.mjs")
	},
	"873b394fb408aec14bcb97425668e65771b5b864274041c85f077a3fd6d865fb": {
		functionName: "saveMailLink_createServerFn_handler",
		importer: () => import("./api-C3hR6D4m.mjs")
	},
	"8745019a469c5281efb9635318101d9214b65424d1772a08832a6ed709b90426": {
		functionName: "addHomeCard_createServerFn_handler",
		importer: () => import("./edit-api-COrw6hSl.mjs")
	},
	"8821554a50338e831661c72c08c6d0fe209bf5fb13d2712fd459c2e960879ba0": {
		functionName: "carryPupilMarks_createServerFn_handler",
		importer: () => import("./books-J-rWRe6B.mjs")
	},
	"882a2859953c84a977a21c61b46ce64d819d4931cc3799a623695395e1d29f01": {
		functionName: "saveCouncilComment_createServerFn_handler",
		importer: () => import("./api-D1v7nMKj.mjs")
	},
	"88573a8d55dcd06f65d00acda83849a2bbecf1bdd1333e306a9764ab87a1e319": {
		functionName: "confirmRoll_createServerFn_handler",
		importer: () => import("./api-svEPfi7Y.mjs")
	},
	"888db34203ecb5af4f98975cf8222187640632ff17fbc3817e00e9fcbcc99435": {
		functionName: "closeBlock_createServerFn_handler",
		importer: () => import("./api-7IXNciHq.mjs")
	},
	"89389955d097764eb8567a97f80ddaaf16074ee29fe8fee67eaf56f3adb255bf": {
		functionName: "previewCurriculumImport_createServerFn_handler",
		importer: () => import("./plans-api-DOpRBprr.mjs")
	},
	"8c65c6321fec2aeabfacef2ffa1daffc8bcc0f2a98da79085afaa7f61aa64a9c": {
		functionName: "getMyTeaching_createServerFn_handler",
		importer: () => import("./assign-DNrPNMFI.mjs")
	},
	"8d3fcea0cc16ac2b49a17dc99d1bf04cf2cf80887f68a542998acc2ecb0d9e26": {
		functionName: "saveSubjectColor_createServerFn_handler",
		importer: () => import("./api-DwIXFA6A.mjs")
	},
	"8f4cbfbd6904f2c7770414030cdaffc1a1137a3bdb91a7a6ba153c59fbfa72a1": {
		functionName: "getTimetable_createServerFn_handler",
		importer: () => import("./api-DwIXFA6A.mjs")
	},
	"9162f2328f2238ee90961d06b9ab9e38d2524db066e77490dfc57df6106b59b9": {
		functionName: "saveNavPins_createServerFn_handler",
		importer: () => import("./nav-api-Zn6rXVLd.mjs")
	},
	"9210f3d9ef0ba96ea0c4a52b56772c8a4fdde0d1d395e09faf23ec5d6234bf05": {
		functionName: "saveBooking_createServerFn_handler",
		importer: () => import("./api-7iwWBlcG.mjs")
	},
	"9265f41cec117ac4955984a4aa6a7f1e6ceac348c6356a98a95fbc346ec336cc": {
		functionName: "setScoreBlackout_createServerFn_handler",
		importer: () => import("./api-BRzbNnwi.mjs")
	},
	"928f18b26e4d01a84799035719983e91c08092f3b8bd734e59b51ccd45651cf2": {
		functionName: "saveExtraLesson_createServerFn_handler",
		importer: () => import("./api-DwIXFA6A.mjs")
	},
	"93ad35099410ed14f1245ed91d1196cab7a29bc009499f970e9b4921ca642b61": {
		functionName: "getSmartschoolReady_createServerFn_handler",
		importer: () => import("./api-CA8_9eUm.mjs")
	},
	"93af03189029a3ae8ef97ce0339330df46f24be89ee2eae5ddad35ada968112d": {
		functionName: "saveMicrosoftSettings_createServerFn_handler",
		importer: () => import("./api-CiRtYEDN.mjs")
	},
	"9471ead4630eddd438b6914341803cb0954f6db27103d19748277a47efd0a0ec": {
		functionName: "removeHomeLink_createServerFn_handler",
		importer: () => import("./edit-api-COrw6hSl.mjs")
	},
	"948830ca90b0bffdc51d8194ec5626aa07b7261621fe3255ad54d907657436ed": {
		functionName: "importNextStudents_createServerFn_handler",
		importer: () => import("./api-1d7N5skl.mjs")
	},
	"95f5bcd6375dbbb1967c754071ae2090cd5ce445854129654c7c91c7526a0e32": {
		functionName: "removeCourseFile_createServerFn_handler",
		importer: () => import("./api-DYIFrEa1.mjs")
	},
	"962a9f3ee9fbbc3fed812bdb28d95edc928483cdc19718cb36ccfa2563b8df5d": {
		functionName: "saveStudentPhoto_createServerFn_handler",
		importer: () => import("./api-C3hR6D4m.mjs")
	},
	"9719205c8efc99c7a2c10b50aaed20618563a9898bbb5b844aa8a09817b148e3": {
		functionName: "saveYearLabels_createServerFn_handler",
		importer: () => import("./api-1d7N5skl.mjs")
	},
	"998b42e30e88efc4e731057d9b146a5a1001a0d5368b6974b56f9fcbe8bc7590": {
		functionName: "sendParentWelcomes_createServerFn_handler",
		importer: () => import("./api-C3hR6D4m.mjs")
	},
	"99c5639dbdf3868eeba4e16ee3bd6988c117eafc4c043bd7590cb10445f8e90b": {
		functionName: "cancelContact_createServerFn_handler",
		importer: () => import("./api-7IXNciHq.mjs")
	},
	"9a280d31e5d07df234a01c72364d51b7e98e857769d82d0a2c6dcfeff84f347f": {
		functionName: "previewLoadTestPurge_createServerFn_handler",
		importer: () => import("./api-DRUkV9p-.mjs")
	},
	"9a5ae737cc0421633d9460bbe3fdfde433c8a61ae295b6bf0ae8849728c9b5e3": {
		functionName: "getViewState_createServerFn_handler",
		importer: () => import("./api-DhF3Pa2R.mjs")
	},
	"9a6c237c4a2047c8ccd9cca3d055c2c807c0ec18cfedac2df59ca6b3fbaa2e54": {
		functionName: "setPasswordFromMail_createServerFn_handler",
		importer: () => import("./api-C3hR6D4m.mjs")
	},
	"9aa267cf32c5f18c23dd30ddc8e8183dfd4c742781d591332159fe4e980cbb62": {
		functionName: "getPlannerWeek_createServerFn_handler",
		importer: () => import("./api-DwIXFA6A.mjs")
	},
	"9c0fc67353857f2cb5077457d0e36924390c8d3042e04122b7da1a4eb64e8bd6": {
		functionName: "removeColleague_createServerFn_handler",
		importer: () => import("./assign-DNrPNMFI.mjs")
	},
	"9e100861b03c3bef970e91a18148448421b2112813b19efe230a6876d3ad8a81": {
		functionName: "removeMyClass_createServerFn_handler",
		importer: () => import("./assign-DNrPNMFI.mjs")
	},
	"9fc34dae32412ae7ed5c33bdfad13892b046a3ced02eb738a236041ca370aea0": {
		functionName: "withdrawPause_createServerFn_handler",
		importer: () => import("./api-7IXNciHq.mjs")
	},
	"a086a9d32bfe24daa2c85a574d6952b5cac430d5b6031389fd849bec882b80b4": {
		functionName: "copyLesson_createServerFn_handler",
		importer: () => import("./api-CJNocnw0.mjs")
	},
	"a2cf7b7a143b2e8e736ae70aed8741fe5f78ae8817321c2478e1822db7aa7358": {
		functionName: "getTodayBoard_createServerFn_handler",
		importer: () => import("./today-api-BidVb26r.mjs")
	},
	"a310647d3aa1e8ffe763176b0b1d380a60c69786d7db3eade1a44c84a4a2e81a": {
		functionName: "listStaffAccess_createServerFn_handler",
		importer: () => import("./staff-CYfTVec_.mjs")
	},
	"a5081bcf9f94871efd358bd07b2e4ee7c639e533efa1497c181b4a584b6aed0d": {
		functionName: "saveCourseFolder_createServerFn_handler",
		importer: () => import("./api-DYIFrEa1.mjs")
	},
	"a50d1f6dc25eaeacacc9755c5b9db84e4ad618bc07d4c9cb85bbf5add4400246": {
		functionName: "cancelBooking_createServerFn_handler",
		importer: () => import("./api-7iwWBlcG.mjs")
	},
	"a535fc2520018c66a5cb0f9b1250b8a71d2eeaeaec83e3f10800985728a847e4": {
		functionName: "updateAssessment_createServerFn_handler",
		importer: () => import("./api-DwIXFA6A.mjs")
	},
	"a55964fbb62a1453cb41f5846c9de38e0ec74ae355c8913f63f3b314e9e00d6f": {
		functionName: "beginMfa_createServerFn_handler",
		importer: () => import("./api-D7jtUARe.mjs")
	},
	"a65f876eef1d2bb89f5075cae98b1ed0c0e8163ebae8d9d791d2d25033f93cb3": {
		functionName: "getParentWelcome_createServerFn_handler",
		importer: () => import("./api-C3hR6D4m.mjs")
	},
	"a66b5e612929a697724268628ab8916fbfd134965f51e79b8b438bedf0132b23": {
		functionName: "openBlock_createServerFn_handler",
		importer: () => import("./api-7IXNciHq.mjs")
	},
	"a8d990f5b8aa8df05ff61b09a1ea4441193412edeb22f7265a32478ce3fa4d6e": {
		functionName: "removeCareMember_createServerFn_handler",
		importer: () => import("./api-CNYp1hk7.mjs")
	},
	"a9971f95f76c7fcd62882060f349e6275236cd15f96b075117dd851f6a5cd7ea": {
		functionName: "getPlannerFile_createServerFn_handler",
		importer: () => import("./api-DwIXFA6A.mjs")
	},
	"a99a220cd8cbabd2712320af515eef4f9b73b1cd8f8ad2e21c0bfcccc03f1af5": {
		functionName: "getReportRelease_createServerFn_handler",
		importer: () => import("./api-D1v7nMKj.mjs")
	},
	"aa2220d70f5f2942bc985e2a7daf682bbdceeb3bc5b75995ba043d9b3a15a686": {
		functionName: "loadExamWork_createServerFn_handler",
		importer: () => import("./api-BIQ3sKuw.mjs")
	},
	"ab560f07bb91d7be65bdc842c2751b24b537567822f81ddd2389a98f52bffd49": {
		functionName: "resetParentPassword_createServerFn_handler",
		importer: () => import("./api-C3hR6D4m.mjs")
	},
	"ab99cc6f78a5fecc1f9431f65e31693feaa2a2f9e9151e566fd1bda1e085cbfc": {
		functionName: "listScoreBooks_createServerFn_handler",
		importer: () => import("./books-J-rWRe6B.mjs")
	},
	"ace930879423776596fbf7ab3ba7e3791a5c4847d18129f1c61872b972b616e6": {
		functionName: "updateOwnPlan_createServerFn_handler",
		importer: () => import("./api-DwIXFA6A.mjs")
	},
	"ad1566836bf958875afba2610edc598f94a6e8f105c249cbd91482bc30169ec9": {
		functionName: "clearClassRule_createServerFn_handler",
		importer: () => import("./books-J-rWRe6B.mjs")
	},
	"ad34d47d48964793e6885f42e6f78f41f962a26379b366f97ab734766dba5251": {
		functionName: "replaceMfa_createServerFn_handler",
		importer: () => import("./api-D7jtUARe.mjs")
	},
	"af4f1f657062a0105cc2a9c6a8e7b90a6a905c369283f0038e6a24b0bd12af78": {
		functionName: "setTicketStatus_createServerFn_handler",
		importer: () => import("./api-7iwWBlcG.mjs")
	},
	"b070482e9ac59019226a94cae5b90e00a4738c505f38d88628e57d2a011db7b0": {
		functionName: "saveSubjectComment_createServerFn_handler",
		importer: () => import("./api-D1v7nMKj.mjs")
	},
	"b0b8500e810dccf430951e986661f93b6236a87116609c8211442a0b2e1012b8": {
		functionName: "carryClassMarks_createServerFn_handler",
		importer: () => import("./books-J-rWRe6B.mjs")
	},
	"b42765f851466280c893505f242e9c8667e2e7a6d9013bd1653141bfba1198f9": {
		functionName: "getMicrosoftReady_createServerFn_handler",
		importer: () => import("./api-CiRtYEDN.mjs")
	},
	"b45b01f793bf598fef0b00bbec00db749eac67f1c946f529e3142337cf627db9": {
		functionName: "submitQuiz_createServerFn_handler",
		importer: () => import("./api-DYIFrEa1.mjs")
	},
	"b60271fc0797f8c6b3e3bb0eea31279eddd686e272356a72ad13b862e1bbdc73": {
		functionName: "handInTask_createServerFn_handler",
		importer: () => import("./api-DYIFrEa1.mjs")
	},
	"b66a6fe973545fdcb0a9dba225c11a5b70a39f4604cdace55d5bc7bfaa82dfb9": {
		functionName: "addCareMember_createServerFn_handler",
		importer: () => import("./api-CNYp1hk7.mjs")
	},
	"b69e80e44665407c66fb9a19993d5e196445172471c8589a36466ebf327f6b38": {
		functionName: "removeStaffAccess_createServerFn_handler",
		importer: () => import("./staff-CYfTVec_.mjs")
	},
	"b7315406b1e6a204fe24a2956151de61d55355b8755aaf61a9c18d1dd71cd04e": {
		functionName: "exportAttendance_createServerFn_handler",
		importer: () => import("./api-svEPfi7Y.mjs")
	},
	"b7ab89a22f69f156c95c03d85001f9947986a27d816eb16c21755febb679bd60": {
		functionName: "copyChoices_createServerFn_handler",
		importer: () => import("./api-CJNocnw0.mjs")
	},
	"b856f3b902bc9129d72d04904e7f2cd7812d1cee5877aee19a5791b08155017f": {
		functionName: "importUntis_createServerFn_handler",
		importer: () => import("./api-DwIXFA6A.mjs")
	},
	"b8883e4a524f1e6f90d3617d2101855b3dc3f98f4d958d497e43b027c698089f": {
		functionName: "saveStudent_createServerFn_handler",
		importer: () => import("./api-BI56hpmH.mjs")
	},
	"b8bf57d03802314b39cfdfe54c13692d715402df5d140b51585eef6fb614f87f": {
		functionName: "importStudents_createServerFn_handler",
		importer: () => import("./api-BI56hpmH.mjs")
	},
	"b93a9e6126c89db0912d7b1cf69b326b54d01daa9a17acdc29c4a4ca7a102da7": {
		functionName: "getMailbox_createServerFn_handler",
		importer: () => import("./api-D_FertG3.mjs")
	},
	"ba69cc99fbfcebd04642bf083941523d83dcebdd8b0f5ddd402d1fcde213614d": {
		functionName: "getYearDesk_createServerFn_handler",
		importer: () => import("./api-1d7N5skl.mjs")
	},
	"ba8ec07c78672ded8ab11073653e3d95b0d57e3bd11a4c8e41a3df38d9e7a75d": {
		functionName: "saveSchoolCard_createServerFn_handler",
		importer: () => import("./api-C3hR6D4m.mjs")
	},
	"bb38818c3512d74423b8f283a352c170097795f5621c02791681cc291656562c": {
		functionName: "setEveningOpen_createServerFn_handler",
		importer: () => import("./api-7IXNciHq.mjs")
	},
	"bbaf795861e531e3bcf8d1af67c485acc6455f90c49b85cbc904a0d475a102db": {
		functionName: "getLessonPack_createServerFn_handler",
		importer: () => import("./api-CJNocnw0.mjs")
	},
	"bc4c7e3b3aa102256039097caedc4560229854a57b4274295c9f103cfb7bd394": {
		functionName: "searchPlannerPupils_createServerFn_handler",
		importer: () => import("./api-DwIXFA6A.mjs")
	},
	"bec026c6ef6b0db84718dda24ed6ceabcbf18e48e66bc0ec3eca5e598a9e57fe": {
		functionName: "saveCoursePost_createServerFn_handler",
		importer: () => import("./api-DYIFrEa1.mjs")
	},
	"bf25fd79e8ef44d8abbe022ec1603e40983cfceeb7677883d32ab8093381a7c2": {
		functionName: "listReportPhrases_createServerFn_handler",
		importer: () => import("./api-D1v7nMKj.mjs")
	},
	"bffd310c0a9d8131b81c9a8d3448e9e1c28e05cf4a21c03693bd9e83005d723c": {
		functionName: "markStudentLeft_createServerFn_handler",
		importer: () => import("./api-CNYp1hk7.mjs")
	},
	"c00a6b4e7f020024d68f782976d3a7fe366613712bc0e5116af5ab4d6a894730": {
		functionName: "saveAssessment_createServerFn_handler",
		importer: () => import("./api-BRzbNnwi.mjs")
	},
	"c09a6132022df0141218e5ceb1cc41ce0a9e3767f200d4600766b590b631d64b": {
		functionName: "exportEnrolments_createServerFn_handler",
		importer: () => import("./api-svEPfi7Y.mjs")
	},
	"c112b6319eb441229d6de4df745bdf9c736fa69f9302884f2dbf2aac23b7842c": {
		functionName: "previewExamClass_createServerFn_handler",
		importer: () => import("./api-BIQ3sKuw.mjs")
	},
	"c12afdb88846fc540e509c0592aae48a95b8c155549fa8652bf99df91f19bfb1": {
		functionName: "saveStaffAccess_createServerFn_handler",
		importer: () => import("./staff-CYfTVec_.mjs")
	},
	"c1b974c85b3f0e47ff59dc7baccf6a3d2cc23c75c69f8913c105c8dd3f586309": {
		functionName: "saveFrame_createServerFn_handler",
		importer: () => import("./edit-api-COrw6hSl.mjs")
	},
	"c2727d7e7c3e23c6d085b588ef6e02b9c13ccb3c44a6eb2b4a7b711b385acbde": {
		functionName: "getMailGroupDesk_createServerFn_handler",
		importer: () => import("./api-D_FertG3.mjs")
	},
	"c5411abe1b7defbc55bdc3a85271a6381e1bda9ef96ad2e4b124377b528bf908": {
		functionName: "createScoreBook_createServerFn_handler",
		importer: () => import("./books-J-rWRe6B.mjs")
	},
	"c54ec04f0053ef4b8dce0c45a177884f58f977148ac89072026f991e27648d82": {
		functionName: "getSchoolSwitches_createServerFn_handler",
		importer: () => import("./switches-CoIPrvWU.mjs")
	},
	"c685a95b2855105500a0077cdcf88286679f186c25afe258b377ca2c208d6040": {
		functionName: "deletePeriod_createServerFn_handler",
		importer: () => import("./api-BRzbNnwi.mjs")
	},
	"c6f2665c76ea83d99162d0c8b3131cb06d995830a2b4917c8f2a4ebe8ced3013": {
		functionName: "deleteTeacher_createServerFn_handler",
		importer: () => import("./api-DRUkV9p-.mjs")
	},
	"c74d70312eccdaa14a2bb24f400ee95e5e1023944d90ef4d496c8ba0a485437d": {
		functionName: "canEditHome_createServerFn_handler",
		importer: () => import("./edit-api-COrw6hSl.mjs")
	},
	"c87c524fa92225ade33910955f731e8300d64fc5cd372e2f4447477fa8325b14": {
		functionName: "saveNextClass_createServerFn_handler",
		importer: () => import("./api-1d7N5skl.mjs")
	},
	"c8d41bf60517dc0258533f8c0757523067028ad6f812cb0ff2075e03c9988f3e": {
		functionName: "getJoinAlert_createServerFn_handler",
		importer: () => import("./api-t4KLIjda.mjs")
	},
	"c9334d25ae25a26ee2792f19fc438771dc8728797fbf84a9afcb1e12cf7600b7": {
		functionName: "saveHomeLink_createServerFn_handler",
		importer: () => import("./edit-api-COrw6hSl.mjs")
	},
	"c93bf6649818001ec793dd1156f5c2ec6b403ea874a564502f896523f41b0608": {
		functionName: "saveToolbox_createServerFn_handler",
		importer: () => import("./api-3WV_9mnh.mjs")
	},
	"c99586e742ed17a99bd11838ce0d357de0b3c94adddfff1980852dce576eb3b8": {
		functionName: "saveBookColumn_createServerFn_handler",
		importer: () => import("./books-J-rWRe6B.mjs")
	},
	"cb47f613d34a19c2b129ec582fb1b1042bc9e5df220fa0c1ba2402b4a0deb5e0": {
		functionName: "saveDuty_createServerFn_handler",
		importer: () => import("./edit-api-COrw6hSl.mjs")
	},
	"ce5011cb5aab6512681a36891d437b181b71bc05692ef506c06cb89efb42170b": {
		functionName: "saveConduct_createServerFn_handler",
		importer: () => import("./api-BRzbNnwi.mjs")
	},
	"cfc16d30e8110346ace4c3e73117430882f8c0d0578f05204eb210ed6523c07d": {
		functionName: "unlinkBookTeacher_createServerFn_handler",
		importer: () => import("./books-J-rWRe6B.mjs")
	},
	"cfdb1b6563375c18fef394dab15c598742d07f8fd29f7a1e4830d209b4407023": {
		functionName: "saveWeekCell_createServerFn_handler",
		importer: () => import("./edit-api-COrw6hSl.mjs")
	},
	"cff4dbc2319922c5afd93f3f2e181bedc9b09de24c9448670bd783d8ad355be3": {
		functionName: "endExam_createServerFn_handler",
		importer: () => import("./api-BIQ3sKuw.mjs")
	},
	"d0d8d218625c5144e4e30e54610faf032dafa7bd00a8a1d4f7bc93d0460bfb37": {
		functionName: "setCalculatorOpen_createServerFn_handler",
		importer: () => import("./switches-CoIPrvWU.mjs")
	},
	"d11b3a7817d6150eb905b8527b5964ef1b52d489a69123b6a6246a610cfb8c77": {
		functionName: "loadCalcWorkspace_createServerFn_handler",
		importer: () => import("./api-BOdMVgUl.mjs")
	},
	"d1716d2f93014ffe4785ae99bc449479dd4578124e52f9ad56140fe285bd87c6": {
		functionName: "pulseExam_createServerFn_handler",
		importer: () => import("./api-BIQ3sKuw.mjs")
	},
	"d190d7c911441983afd73710971f6a5caf298a354bb8df6ac83a796820a80da9": {
		functionName: "removeAssignment_createServerFn_handler",
		importer: () => import("./api-DRUkV9p-.mjs")
	},
	"d2c3d4a7f55d9e6a54e2fafcb3d0814307182efaec42af21aa3719becc79dbcb": {
		functionName: "getMessageFile_createServerFn_handler",
		importer: () => import("./api-D_FertG3.mjs")
	},
	"d352a90b385677b17e36f63a17b487a6ecb7bf5bef279f65c7d243bbc74c312f": {
		functionName: "setMeasureFlags_createServerFn_handler",
		importer: () => import("./api-CNYp1hk7.mjs")
	},
	"d38a09cc8b0dc1d98ba62070c703d5f0020aeb27ebdc4b786e9f37d92ccbd55f": {
		functionName: "searchPlanner_createServerFn_handler",
		importer: () => import("./api-DwIXFA6A.mjs")
	},
	"d59cef757f28d8f7acf74327317cfbf6608f7c0d8447676eb882d661fc07de16": {
		functionName: "listPlanHints_createServerFn_handler",
		importer: () => import("./plans-api-DOpRBprr.mjs")
	},
	"d66259f02dabcc9767c498910e09289b9b3e5f042765ed357aa5b6fb276ee6a7": {
		functionName: "bookContact_createServerFn_handler",
		importer: () => import("./api-7IXNciHq.mjs")
	},
	"d6a335fdd7ce0087dd7d2cb63959a5fb0880d02c58ef3994f437ce2105af4c88": {
		functionName: "denyJoin_createServerFn_handler",
		importer: () => import("./api-t4KLIjda.mjs")
	},
	"d6e52f3a5b74ddc49fefe22117c664c50ceca63517df89f5493491c63a7db6eb": {
		functionName: "joinExam_createServerFn_handler",
		importer: () => import("./api-BIQ3sKuw.mjs")
	},
	"d791b5321f286ae2c415f977bcf9bbd64b7bba516b8a9c7e98e2e8d9c1bc4ad6": {
		functionName: "setCourseFileVisible_createServerFn_handler",
		importer: () => import("./api-DYIFrEa1.mjs")
	},
	"d7eeabcdb375514999e13ce86d6c2f277e5779caa010ed4f02ffa485c4d022b2": {
		functionName: "assignStudent_createServerFn_handler",
		importer: () => import("./api-BI56hpmH.mjs")
	},
	"d85bf24f0906479f1daa0600116da9ce1abede36fbe76bec872377dfaf3a343e": {
		functionName: "clearStaffMfa_createServerFn_handler",
		importer: () => import("./api-D7jtUARe.mjs")
	},
	"d8d3b5639704f74e642612862d15ada77e9066f433d85ad64b9341964c72b016": {
		functionName: "linkBookTeacher_createServerFn_handler",
		importer: () => import("./books-J-rWRe6B.mjs")
	},
	"d9691029aff15f267a8d7a4f67c5b679387f1280a4a2a4fc025240aa9fd21c57": {
		functionName: "confirmMailCode_createServerFn_handler",
		importer: () => import("./api-C3hR6D4m.mjs")
	},
	"d9bcc03baed4c93436b0e5f8c5cc5321b0feebb472cdba6e8a82820bfcbebd52": {
		functionName: "getQuiz_createServerFn_handler",
		importer: () => import("./api-DYIFrEa1.mjs")
	},
	"da076ac1598bb7ee586e449615a78146856bce767f60c7966f0365c20f8668c8": {
		functionName: "listPasswordMails_createServerFn_handler",
		importer: () => import("./api-C3hR6D4m.mjs")
	},
	"da7b21fb2ebb8e690f75d0ca7e26d534ee9bc0e7dd7fc8e5aed7dd13dbcb21c9": {
		functionName: "setBookOnReport_createServerFn_handler",
		importer: () => import("./books-J-rWRe6B.mjs")
	},
	"da9c095a57d3834429767e92e9198937c4a93b9bc17443c844be1742ecf8cf17": {
		functionName: "wipeDemoSchool_createServerFn_handler",
		importer: () => import("./api-DscNuzUM.mjs")
	},
	"dac5f6c805a30de06b40cefee01f8ef8e20d3cdce7e641ba82040a1a81f92a09": {
		functionName: "deleteStudent_createServerFn_handler",
		importer: () => import("./api-BI56hpmH.mjs")
	},
	"db698136684d08136229b8e90956ff241aadb99b296c9daac893d304b2a76318": {
		functionName: "savePupilPlan_createServerFn_handler",
		importer: () => import("./api-DwIXFA6A.mjs")
	},
	"dbe57dd7206b75e891fe8952020c0015637e4d5f43330a50acf819c80df933b0": {
		functionName: "reviewCurriculumPlan_createServerFn_handler",
		importer: () => import("./plans-api-DOpRBprr.mjs")
	},
	"dc4425f80ecc6f8ab030fa5c5a26c53580f70fa462cd886d71fdfbc5ddd13e44": {
		functionName: "saveProfile_createServerFn_handler",
		importer: () => import("./api-C3hR6D4m.mjs")
	},
	"dc7b9ccca67912bb75c517714919ed9e9c0d26f5c070b7e86b85dd462ca2c1e6": {
		functionName: "getAttendance_createServerFn_handler",
		importer: () => import("./api-svEPfi7Y.mjs")
	},
	"e03bcc76268352ea2cd7a04c200e563e529bf9a558b978094a37a5fb6922af5a": {
		functionName: "getContactDesk_createServerFn_handler",
		importer: () => import("./api-7IXNciHq.mjs")
	},
	"e1322950f100f297c5cdde712231144826431ac60ad76395fa0bff693b92580a": {
		functionName: "addBookable_createServerFn_handler",
		importer: () => import("./api-7iwWBlcG.mjs")
	},
	"e244ff182efde32e23b107691567ef9e0ec4f2e1c2e60ca0050c0d674c9d55c7": {
		functionName: "saveExamWork_createServerFn_handler",
		importer: () => import("./api-BIQ3sKuw.mjs")
	},
	"e35eb6f6386badd45fbabf5686ba4822ea7cc8c1ccceb42c9d9aa76428b1c7fb": {
		functionName: "savePlannerItem_createServerFn_handler",
		importer: () => import("./api-C3hR6D4m.mjs")
	},
	"e47ea29245bb7ed38f28d305bde78990a67accc50a1baf201162505e7fe5396e": {
		functionName: "acknowledgeMessage_createServerFn_handler",
		importer: () => import("./api-D_FertG3.mjs")
	},
	"e6573679cd37222488018e10a59b9912a9027ab5650434c7f50878bd0657b424": {
		functionName: "deleteReportPhrase_createServerFn_handler",
		importer: () => import("./api-D1v7nMKj.mjs")
	},
	"e6e4786df84fd372daf7a4d99a5b9dfe46ab9e906c431e44c2d20f3e45beb6af": {
		functionName: "getSchoolCard_createServerFn_handler",
		importer: () => import("./api-C3hR6D4m.mjs")
	},
	"e7259c10f6c3ad1959d18e7b3a2c1fe0ef10fb39ba47aa3945c4b4357aa391cd": {
		functionName: "getJoinDesk_createServerFn_handler",
		importer: () => import("./api-t4KLIjda.mjs")
	},
	"e81b462cdef7924a4c371750560191999b809a41efa701ec2c7e571162793c0e": {
		functionName: "addHomeLink_createServerFn_handler",
		importer: () => import("./edit-api-COrw6hSl.mjs")
	},
	"e848df7a64d0c50a1e140f4aa3b763ddf24bc1572bd9f61d8ea94ed3a74faaff": {
		functionName: "getLessonNotes_createServerFn_handler",
		importer: () => import("./api-DwIXFA6A.mjs")
	},
	"e85b259b301ff542612b74f22aa0efd8da6216cc79fd4f5226e099672117edd1": {
		functionName: "removeEvening_createServerFn_handler",
		importer: () => import("./api-7IXNciHq.mjs")
	},
	"e9d7b4d1fb86b914804c34c3d53f78846e9a3dd921c770236625db811ceb4e27": {
		functionName: "saveCourseLink_createServerFn_handler",
		importer: () => import("./api-DYIFrEa1.mjs")
	},
	"ea2ceb7c9e6440be158a0959aecd8000708a045cc093f4fb7d55a5a57dc70e0b": {
		functionName: "runDueToolboxSync_createServerFn_handler",
		importer: () => import("./api-3WV_9mnh.mjs")
	},
	"ea41650644403d8745961a50f728978ed4830a6017e12de9cec48548241f0c57": {
		functionName: "noteOwnPassword_createServerFn_handler",
		importer: () => import("./api-C3hR6D4m.mjs")
	},
	"eae03ef64a54f7a0ed3ee6b2e381224be8b1c433bc0a5a9e1098cfbc410911d2": {
		functionName: "saveLessonNote_createServerFn_handler",
		importer: () => import("./api-DwIXFA6A.mjs")
	},
	"eb1e6a6ff9884490b5880741906e3588cbebf0bde06effcbf951d845b0d51adf": {
		functionName: "setEveningRemind_createServerFn_handler",
		importer: () => import("./api-7IXNciHq.mjs")
	},
	"eb29fbe25d14b01a505cbb220efddb81656b35f7c5c2dd97bb919c941d894bc8": {
		functionName: "saveMailGroup_createServerFn_handler",
		importer: () => import("./api-D_FertG3.mjs")
	},
	"ecce7ee186bc98d55481931390c934a489117e156951a453e291feacf6518edc": {
		functionName: "clearView_createServerFn_handler",
		importer: () => import("./api-DhF3Pa2R.mjs")
	},
	"ee809bcb285c2e065699db1b0f1bead1d24b5f3828399eae5f4d66c505d9b12b": {
		functionName: "confirmCurriculumPlan_createServerFn_handler",
		importer: () => import("./plans-api-DOpRBprr.mjs")
	},
	"ef3fc59cc6da04b9e57c16a6af243ad289b9556d36a9ef02a70418ca1c593cad": {
		functionName: "downloadCourseBlob_createServerFn_handler",
		importer: () => import("./api-DYIFrEa1.mjs")
	},
	"efaf7cdd51ccda130f4476169eb57468185ddd27a2e44b5c8b69061c04c6ed43": {
		functionName: "getToolbox_createServerFn_handler",
		importer: () => import("./api-3WV_9mnh.mjs")
	},
	"f00c790f35dc9196a08f9a70c37801c94b005ae29f700ec20c608064c1b9a6e8": {
		functionName: "saveClassDesk_createServerFn_handler",
		importer: () => import("./api-D1v7nMKj.mjs")
	},
	"f0a4d87cb9b2a39059372eae6fed11ea1d8cbc6aeddd9c9c6898962327c4ebf9": {
		functionName: "mergeSubjects_createServerFn_handler",
		importer: () => import("./books-J-rWRe6B.mjs")
	},
	"f0dc8253293858b6556fe7369a41cadcb9a5e65809f2826534c47d45c69d7765": {
		functionName: "getNotices_createServerFn_handler",
		importer: () => import("./notices-um74Plyi.mjs")
	},
	"f6381bd9b3201d61d0bd736b7f370163cfb431f62a3a469e3af114b3b68c3abb": {
		functionName: "getMyAccount_createServerFn_handler",
		importer: () => import("./api-C3hR6D4m.mjs")
	},
	"f6fa88564c0d10283522d9cc4d8130ab47e897bbc5a1dc0c354f1350370ff7e4": {
		functionName: "getCareDesk_createServerFn_handler",
		importer: () => import("./api-CNYp1hk7.mjs")
	},
	"f810c58d509f56695e003e8a25d435cf6f840de835f8d324e35a703950151845": {
		functionName: "publishPeriod_createServerFn_handler",
		importer: () => import("./api-BRzbNnwi.mjs")
	},
	"f868fe6ceeec65d5516e139d0a4208c188496c49a481edd824c587baaab28c35": {
		functionName: "saveCourseTask_createServerFn_handler",
		importer: () => import("./api-DYIFrEa1.mjs")
	},
	"f95742cd24922235e8792e1c1e211d948b14603a6baf96a9c5bb71881006c2d1": {
		functionName: "getReportHome_createServerFn_handler",
		importer: () => import("./api-D1v7nMKj.mjs")
	},
	"fb1a6fd1f6ad6c8b40657284cbec03baa29882ebdc783efc25abb9de6efa071d": {
		functionName: "addColleague_createServerFn_handler",
		importer: () => import("./assign-DNrPNMFI.mjs")
	},
	"fc96af3e144baf0bc7727edcbc80a0af66f2ee675ac7d6f865dfefb8952a489d": {
		functionName: "saveDraft_createServerFn_handler",
		importer: () => import("./api-D_FertG3.mjs")
	},
	"fdf231c2d475cd5d9e51ba5dc36703a7d62efe822765258c3fbf593aae44ac1e": {
		functionName: "setReportVisible_createServerFn_handler",
		importer: () => import("./api-D1v7nMKj.mjs")
	},
	"ff727d768b28d2e10e246dfdc8acfb5aca62348772b30bca9541a919988fccbf": {
		functionName: "getMailLink_createServerFn_handler",
		importer: () => import("./api-C3hR6D4m.mjs")
	}
};
async function getServerFnById(id, access) {
	const serverFnInfo = manifest[id];
	if (!serverFnInfo) throw new Error("Server function info not found for " + id);
	const fnModule = serverFnInfo.module ??= await serverFnInfo.importer();
	if (!fnModule) throw new Error("Server function module not resolved for " + id);
	const action = fnModule[serverFnInfo.functionName];
	if (!action) throw new Error("Server function module export not resolved for serverFn ID: " + id);
	return action;
}
var TSS_FORMDATA_CONTEXT = "__TSS_CONTEXT";
var TSS_SERVER_FUNCTION = Symbol.for("TSS_SERVER_FUNCTION");
var TSS_SERVER_FUNCTION_FACTORY = Symbol.for("TSS_SERVER_FUNCTION_FACTORY");
var X_TSS_SERIALIZED = "x-tss-serialized";
var X_TSS_RAW_RESPONSE = "x-tss-raw";
/** Content-Type for multiplexed framed responses (RawStream support) */
var TSS_CONTENT_TYPE_FRAMED = "application/x-tss-framed";
/** Largest payload accepted by one framed-protocol record. */
var MAX_FRAME_PAYLOAD_SIZE = 16777216;
/** Largest number of raw streams accepted in one framed response. */
var MAX_FRAMED_STREAMS = 1024;
/** Full Content-Type header value with version parameter */
var TSS_CONTENT_TYPE_FRAMED_VERSIONED = `${TSS_CONTENT_TYPE_FRAMED}; v=1`;
var GLOBAL_STORAGE_KEY = Symbol.for("tanstack-start:start-storage-context");
var globalObj = globalThis;
if (!globalObj[GLOBAL_STORAGE_KEY]) globalObj[GLOBAL_STORAGE_KEY] = new AsyncLocalStorage();
var startStorage = globalObj[GLOBAL_STORAGE_KEY];
async function runWithStartContext(context, fn) {
	return startStorage.run(context, fn);
}
function getStartContext(opts) {
	const context = startStorage.getStore();
	if (!context && opts?.throwIfNotFound !== false) throw new Error(`No Start context found in AsyncLocalStorage. Make sure you are using the function within the server runtime.`);
	return context;
}
var getStartOptions = () => getStartContext().startOptions;
/** Start's serialization adapters followed by `routerPlugins`. */
function getSerovalPlugins(routerPlugins) {
	return [...(getStartOptions()?.serializationAdapters)?.map(makeSerovalPlugin) ?? [], ...routerPlugins];
}
/**
* Binary frame protocol for multiplexing JSON and raw streams over HTTP.
*
* Frame format: [type:1][streamId:4][length:4][payload:length]
* - type: 1 byte - frame type (JSON, CHUNK, END, ERROR)
* - streamId: 4 bytes big-endian uint32 - stream identifier
* - length: 4 bytes big-endian uint32 - payload length
* - payload: variable length bytes
*/
/** Cached TextEncoder for frame encoding */
var textEncoder$1 = new TextEncoder();
/** Shared empty payload for END frames - avoids allocation per call */
var EMPTY_PAYLOAD = /* @__PURE__ */ new Uint8Array(0);
var MAX_ERROR_MESSAGE_CODE_UNITS = 4096;
/**
* Encodes a single frame with header and payload.
*/
function encodeFrame(type, streamId, payload) {
	if (payload.byteLength > 16777216) throw new RangeError(`Frame payload exceeds ${MAX_FRAME_PAYLOAD_SIZE} bytes`);
	const frame = new Uint8Array(9 + payload.length);
	frame[0] = type;
	frame[1] = streamId >>> 24 & 255;
	frame[2] = streamId >>> 16 & 255;
	frame[3] = streamId >>> 8 & 255;
	frame[4] = streamId & 255;
	frame[5] = payload.length >>> 24 & 255;
	frame[6] = payload.length >>> 16 & 255;
	frame[7] = payload.length >>> 8 & 255;
	frame[8] = payload.length & 255;
	frame.set(payload, 9);
	return frame;
}
/** Encodes an error message payload, truncated to a bounded length. */
function encodeErrorPayload(error) {
	const originalMessage = error instanceof Error ? error.message : String(error ?? "Unknown error");
	const message = originalMessage.length > MAX_ERROR_MESSAGE_CODE_UNITS ? `${originalMessage.slice(0, MAX_ERROR_MESSAGE_CODE_UNITS)}…` : originalMessage;
	return textEncoder$1.encode(message);
}
/**
* Creates a multiplexed ReadableStream from serialized response records.
*
* A record's JSON frame is admitted before any raw stream referenced by that
* record starts. Raw streams from admitted records are pumped concurrently.
* The caller bounds the stream count before records reach this function.
*/
function createMultiplexedStream(recordStream, options = {}) {
	let controller;
	let stopped = false;
	let activePumps = 0;
	let wakeDemand;
	let admission;
	const readers = /* @__PURE__ */ new Set();
	const pendingRawStreams = /* @__PURE__ */ new Set();
	const abortOutput = () => errorOutput(options.signal?.reason);
	const wakeAdmission = () => {
		const wake = wakeDemand;
		wakeDemand = void 0;
		wake?.();
	};
	const cancelReader = (reader, reason) => {
		reader.cancel(reason).catch(() => {});
	};
	const cancelStream = (stream, reason) => {
		stream.cancel(reason).catch(() => {});
	};
	const stop = (reason) => {
		if (stopped) return false;
		stopped = [reason];
		options.signal?.removeEventListener("abort", abortOutput);
		wakeAdmission();
		for (const reader of readers) cancelReader(reader, reason);
		for (const stream of pendingRawStreams) cancelStream(stream, reason);
		pendingRawStreams.clear();
		return true;
	};
	const errorOutput = (error) => {
		if (!stop(error)) return;
		try {
			controller.error(error);
		} catch {}
	};
	const waitForDemand = async () => {
		while (!stopped && (controller.desiredSize ?? 0) <= 0) await new Promise((resolve) => {
			wakeDemand = resolve;
		});
		return !stopped;
	};
	const admitFrame = (type, streamId, payload) => {
		if (stopped) return false;
		if (!admission && (controller.desiredSize ?? 0) > 0) {
			controller.enqueue(encodeFrame(type, streamId, payload));
			return true;
		}
		const runAdmission = async () => {
			if (!await waitForDemand()) return false;
			controller.enqueue(encodeFrame(type, streamId, payload));
			return true;
		};
		const result = admission ? admission.then(runAdmission) : runAdmission();
		const clearAdmission = () => {
			if (admission === tail) admission = void 0;
		};
		const tail = result.then(clearAdmission, clearAdmission);
		admission = tail;
		return result;
	};
	const maybeClose = () => {
		if (activePumps !== 0 || !stop()) return;
		try {
			controller.close();
		} catch {}
	};
	const startPump = (pump) => {
		activePumps++;
		pump().then(() => {
			activePumps--;
			maybeClose();
		}, (error) => {
			activePumps--;
			errorOutput(error);
		});
	};
	async function pumpRawStream(streamId, stream) {
		const reader = stream.getReader();
		readers.add(reader);
		try {
			while (!stopped) {
				const { done, value } = await reader.read();
				if (stopped) return;
				if (done) {
					const frameAdmission = admitFrame(2, streamId, EMPTY_PAYLOAD);
					if (frameAdmission !== true) await frameAdmission;
					return;
				}
				if (!(value instanceof Uint8Array)) throw new TypeError("RawStream chunks must be Uint8Array");
				let offset = 0;
				do {
					const frameAdmission = admitFrame(1, streamId, value.byteLength <= 16777216 ? value : value.subarray(offset, offset + MAX_FRAME_PAYLOAD_SIZE));
					if (frameAdmission !== true && (frameAdmission === false || !await frameAdmission)) return;
					offset += MAX_FRAME_PAYLOAD_SIZE;
				} while (offset < value.byteLength);
			}
		} catch (error) {
			if (!stopped) {
				const frameAdmission = admitFrame(3, streamId, encodeErrorPayload(error));
				if (frameAdmission !== true) await frameAdmission;
			}
		} finally {
			readers.delete(reader);
			reader.releaseLock();
		}
	}
	async function pumpRecords() {
		const reader = recordStream.getReader();
		readers.add(reader);
		try {
			while (!stopped) {
				const { done, value } = await reader.read();
				if (stopped) {
					if (!done) for (const registration of value.rawStreams) cancelStream(registration.stream, stopped[0]);
					return;
				}
				if (done) return;
				for (const registration of value.rawStreams) pendingRawStreams.add(registration.stream);
				const frameAdmission = admitFrame(0, 0, value.json);
				if (frameAdmission !== true && (frameAdmission === false || !await frameAdmission)) return;
				for (const registration of value.rawStreams) {
					pendingRawStreams.delete(registration.stream);
					startPump(pumpRawStream.bind(void 0, registration.id, registration.stream));
				}
			}
		} catch (error) {
			if (!stopped) errorOutput(error);
		} finally {
			readers.delete(reader);
			reader.releaseLock();
		}
	}
	return new ReadableStream({
		start(ctrl) {
			controller = ctrl;
			if (options.signal?.aborted) {
				cancelStream(recordStream, options.signal.reason);
				errorOutput(options.signal.reason);
				return;
			}
			options.signal?.addEventListener("abort", abortOutput, { once: true });
			startPump(pumpRecords);
		},
		pull() {
			wakeAdmission();
		},
		cancel(reason) {
			if (stop(reason)) options.onCancel?.(reason);
		}
	});
}
function isSafeKey(key) {
	return key !== "__proto__" && key !== "constructor" && key !== "prototype";
}
/**
* Merge target and source into a new null-proto object, filtering dangerous keys.
*/
function safeObjectMerge(target, source) {
	const result = Object.create(null);
	if (target) {
		for (const key of Object.keys(target)) if (isSafeKey(key)) result[key] = target[key];
	}
	if (source && typeof source === "object") {
		for (const key of Object.keys(source)) if (isSafeKey(key)) result[key] = source[key];
	}
	return result;
}
/**
* Create a null-prototype object, optionally copying from source.
*/
function createNullProtoObject(source) {
	if (!source) return Object.create(null);
	const obj = Object.create(null);
	for (const key of Object.keys(source)) if (isSafeKey(key)) obj[key] = source[key];
	return obj;
}
var getStartContextServerOnly = getStartContext;
var createServerFn = (options, __opts) => {
	const resolvedOptions = __opts || options || {};
	if (typeof resolvedOptions.method === "undefined") resolvedOptions.method = "GET";
	const setValidator = (validator) => {
		return createServerFn(void 0, {
			...resolvedOptions,
			validator,
			inputValidator: validator
		});
	};
	const res = {
		options: resolvedOptions,
		middleware: (middleware) => {
			const newMiddleware = [...resolvedOptions.middleware || []];
			middleware.forEach((item) => {
				if (TSS_SERVER_FUNCTION_FACTORY in item) {
					if (item.options.middleware) newMiddleware.push(...item.options.middleware);
				} else newMiddleware.push(item);
			});
			const res = createServerFn(void 0, {
				...resolvedOptions,
				middleware: newMiddleware
			});
			res[TSS_SERVER_FUNCTION_FACTORY] = true;
			return res;
		},
		validator: setValidator,
		inputValidator: setValidator,
		handler: (...args) => {
			const [extractedFn, serverFn] = args;
			const newOptions = {
				...resolvedOptions,
				extractedFn,
				serverFn
			};
			const resolvedMiddleware = [...newOptions.middleware || [], serverFnBaseToMiddleware(newOptions)];
			extractedFn.method = resolvedOptions.method;
			return Object.assign(async (opts) => {
				const result = await executeMiddleware$1(resolvedMiddleware, "client", {
					...extractedFn,
					...newOptions,
					data: opts?.data,
					headers: opts?.headers,
					signal: opts?.signal,
					fetch: opts?.fetch,
					context: createNullProtoObject()
				});
				const redirect = parseRedirect(result.error);
				if (redirect) throw redirect;
				if (result.error) throw result.error;
				return result.result;
			}, {
				...extractedFn,
				method: resolvedOptions.method,
				__executeServer: async (opts) => {
					const startContext = getStartContextServerOnly();
					const serverContextAfterGlobalMiddlewares = startContext.contextAfterGlobalMiddlewares;
					return await executeMiddleware$1(resolvedMiddleware, "server", {
						...extractedFn,
						data: opts.data,
						method: opts.method ?? resolvedOptions.method,
						serverFnMeta: extractedFn.serverFnMeta,
						context: safeObjectMerge(opts.context, serverContextAfterGlobalMiddlewares),
						request: startContext.request
					}).then((d) => ({
						result: d.result,
						error: d.error,
						context: d.sendContext
					}));
				}
			});
		}
	};
	const fun = (options) => {
		return createServerFn(void 0, {
			...resolvedOptions,
			...options
		});
	};
	return Object.assign(fun, res);
};
async function executeMiddleware$1(middlewares, env, opts) {
	let flattenedMiddlewares = flattenMiddlewares([...getStartOptions()?.functionMiddleware || [], ...middlewares]);
	if (env === "server") {
		const startContext = getStartContextServerOnly({ throwIfNotFound: false });
		if (startContext?.executedRequestMiddlewares) flattenedMiddlewares = flattenedMiddlewares.filter((m) => !startContext.executedRequestMiddlewares.has(m));
	}
	const callNextMiddleware = async (ctx) => {
		const nextMiddleware = flattenedMiddlewares.shift();
		if (!nextMiddleware) return ctx;
		try {
			let validator = "validator" in nextMiddleware.options ? nextMiddleware.options.validator : void 0;
			if (!validator && "inputValidator" in nextMiddleware.options) validator = nextMiddleware.options.inputValidator;
			if (validator && env === "server") ctx.data = await execValidator(validator, ctx.data);
			let middlewareFn = void 0;
			if (env === "client") {
				if ("client" in nextMiddleware.options) middlewareFn = nextMiddleware.options.client;
			} else if ("server" in nextMiddleware.options) middlewareFn = nextMiddleware.options.server;
			if (middlewareFn) {
				const userNext = async (userCtx = {}) => {
					const result = await callNextMiddleware({
						...ctx,
						...userCtx,
						context: safeObjectMerge(ctx.context, userCtx.context),
						sendContext: safeObjectMerge(ctx.sendContext, userCtx.sendContext),
						headers: mergeHeaders(ctx.headers, userCtx.headers),
						_callSiteFetch: ctx._callSiteFetch,
						fetch: ctx._callSiteFetch ?? userCtx.fetch ?? ctx.fetch,
						result: userCtx.result !== void 0 ? userCtx.result : userCtx instanceof Response ? userCtx : ctx.result,
						error: userCtx.error ?? ctx.error
					});
					if (result.error) throw result.error;
					return result;
				};
				const result = await middlewareFn({
					...ctx,
					next: userNext
				});
				if (isRedirect(result)) return {
					...ctx,
					error: result
				};
				if (result instanceof Response) return {
					...ctx,
					result
				};
				if (!result) throw new Error("User middleware returned undefined. You must call next() or return a result in your middlewares.");
				return result;
			}
			return callNextMiddleware(ctx);
		} catch (error) {
			return {
				...ctx,
				error
			};
		}
	};
	return callNextMiddleware({
		...opts,
		headers: opts.headers || {},
		sendContext: opts.sendContext || {},
		context: opts.context || createNullProtoObject(),
		_callSiteFetch: opts.fetch
	});
}
function flattenMiddlewares(middlewares, maxDepth = 100) {
	const seen = /* @__PURE__ */ new Set();
	const flattened = [];
	const recurse = (middleware, depth) => {
		if (depth > maxDepth) throw new Error(`Middleware nesting depth exceeded maximum of ${maxDepth}. Check for circular references.`);
		middleware.forEach((m) => {
			if (m.options.middleware) recurse(m.options.middleware, depth + 1);
			if (!seen.has(m)) {
				seen.add(m);
				flattened.push(m);
			}
		});
	};
	recurse(middlewares, 0);
	return flattened;
}
async function execValidator(validator, input) {
	if (validator == null) return {};
	if ("~standard" in validator) {
		const result = await validator["~standard"].validate(input);
		if (result.issues) throw new Error(JSON.stringify(result.issues, void 0, 2));
		return result.value;
	}
	if ("parse" in validator) return validator.parse(input);
	if (typeof validator === "function") return validator(input);
	throw new Error("Invalid validator type!");
}
function serverFnBaseToMiddleware(options) {
	return {
		"~types": void 0,
		options: {
			inputValidator: options.validator ?? options.inputValidator,
			client: async ({ next, sendContext, fetch, ...ctx }) => {
				const payload = {
					...ctx,
					context: sendContext,
					fetch
				};
				return next(await options.extractedFn?.(payload));
			},
			server: async ({ next, ...ctx }) => {
				const result = await options.serverFn?.(ctx);
				return next({
					...ctx,
					result
				});
			}
		}
	};
}
var createMiddleware = (options, __opts) => {
	const resolvedOptions = {
		type: "request",
		...__opts || options
	};
	const setValidator = (validator) => {
		return createMiddleware({}, Object.assign(resolvedOptions, {
			validator,
			inputValidator: validator
		}));
	};
	return {
		options: resolvedOptions,
		middleware: (middleware) => {
			return createMiddleware({}, Object.assign(resolvedOptions, { middleware }));
		},
		validator: setValidator,
		inputValidator: setValidator,
		client: (client) => {
			return createMiddleware({}, Object.assign(resolvedOptions, { client }));
		},
		server: (server) => {
			return createMiddleware({}, Object.assign(resolvedOptions, { server }));
		}
	};
};
var innerCreateCsrfMiddleware = (opts = {}) => {
	return createMiddleware().server(async (ctx) => {
		const csrfCtx = ctx;
		if (opts.filter && !await opts.filter(csrfCtx)) return ctx.next();
		if (await isCsrfRequestAllowed(opts, csrfCtx)) return ctx.next();
		return getFailureResponse(opts, csrfCtx);
	});
};
var createCsrfMiddleware = innerCreateCsrfMiddleware;
async function isCsrfRequestAllowed(opts, ctx) {
	const result = await getCsrfRequestValidationResult(opts, ctx);
	return result === true || result === void 0 && opts.allowRequestsWithoutOriginCheck === true;
}
async function getCsrfRequestValidationResult(opts, ctx) {
	const fetchSite = ctx.request.headers.get("Sec-Fetch-Site");
	if (fetchSite !== null) return matchValue(opts.secFetchSite ?? "same-origin", fetchSite, ctx);
	const origin = ctx.request.headers.get("Origin");
	if (origin !== null) {
		if (opts.origin) return matchValue(opts.origin, origin, ctx);
		return origin === new URL(ctx.request.url).origin;
	}
	const referer = ctx.request.headers.get("Referer");
	if (referer === null || opts.referer === false) return;
	if (typeof opts.referer === "function") return opts.referer(referer, ctx);
	if (opts.origin) {
		const refererOrigin = getOriginFromUrl(referer);
		return refererOrigin !== void 0 && matchValue(opts.origin, refererOrigin, ctx);
	}
	return isRefererSameOrigin(referer, new URL(ctx.request.url).origin);
}
async function matchValue(matcher, value, ctx) {
	if (typeof matcher === "function") return matcher(value, ctx);
	if (Array.isArray(matcher)) return matcher.includes(value);
	return value === matcher;
}
function getOriginFromUrl(url) {
	try {
		return new URL(url).origin;
	} catch {
		return;
	}
}
function isRefererSameOrigin(referer, requestOrigin) {
	if (referer === requestOrigin) return true;
	if (!referer.startsWith(requestOrigin)) return false;
	if (referer.length === requestOrigin.length) return true;
	const code = referer.charCodeAt(requestOrigin.length);
	return code === 47 || code === 63 || code === 35;
}
async function getFailureResponse(opts, ctx) {
	if (typeof opts.failureResponse === "function") return opts.failureResponse(ctx);
	return opts.failureResponse?.clone() ?? new Response("Forbidden", { status: 403 });
}
var serovalPlugins = void 0;
var FORM_DATA_CONTENT_TYPES = ["multipart/form-data", "application/x-www-form-urlencoded"];
var MAX_PAYLOAD_SIZE = 1e6;
var MAX_PENDING_SERIALIZATION_RECORDS = 1024;
var MAX_PENDING_SERIALIZATION_BYTES = 33554432;
var textEncoder = new TextEncoder();
function encodeSerializationRecord(value) {
	return textEncoder.encode(JSON.stringify(value));
}
function exceedsPendingSerializationLimit(record, recordCount, pendingBytes) {
	return recordCount >= MAX_PENDING_SERIALIZATION_RECORDS || pendingBytes + record.byteLength > MAX_PENDING_SERIALIZATION_BYTES;
}
function runSerializationCleanup(dispose) {
	try {
		dispose();
	} catch {}
}
function cancelRawStream(stream, reason) {
	stream.cancel(reason).catch(() => {});
}
var handleServerAction = async ({ request, context, serverFnId }) => {
	const methodUpper = request.method.toUpperCase();
	const url = new URL(request.url);
	const action = await getServerFnById(serverFnId, { origin: "client" });
	if (action.method && methodUpper !== action.method) return new Response(`expected ${action.method} method. Got ${methodUpper}`, {
		status: 405,
		headers: { Allow: action.method }
	});
	const isServerFn = request.headers.get("x-tsr-serverFn") === "true";
	serovalPlugins ??= getSerovalPlugins(defaultSerovalDeserializerPlugins);
	const contentType = request.headers.get("Content-Type");
	try {
		let res;
		if (FORM_DATA_CONTENT_TYPES.some((type) => contentType && contentType.includes(type))) {
			if (methodUpper === "GET") invariant();
			const formData = await request.formData();
			const serializedContext = formData.get(TSS_FORMDATA_CONTEXT);
			formData.delete(TSS_FORMDATA_CONTEXT);
			const params = {
				context,
				data: formData,
				method: methodUpper
			};
			if (typeof serializedContext === "string") try {
				const deserializedContext = fromJSON(JSON.parse(serializedContext), { plugins: serovalPlugins });
				if (typeof deserializedContext === "object" && deserializedContext) params.context = safeObjectMerge(deserializedContext, context);
			} catch (e) {}
			res = await action(params);
		} else if (methodUpper === "GET") {
			const payloadParam = url.searchParams.get("payload");
			if (payloadParam && payloadParam.length > MAX_PAYLOAD_SIZE) throw new Error("Payload too large");
			const payload = payloadParam ? fromJSON(JSON.parse(payloadParam), { plugins: serovalPlugins }) : void 0;
			res = await action({
				data: payload?.data,
				context: safeObjectMerge(payload?.context, context),
				method: methodUpper
			});
		} else {
			const payload = contentType?.includes("application/json") ? fromJSON(await request.json(), { plugins: serovalPlugins }) : void 0;
			res = await action({
				data: payload?.data,
				context: safeObjectMerge(payload?.context, context),
				method: methodUpper
			});
		}
		const unwrapped = res.error !== void 0 ? res.error : res.result;
		if (isNotFound(res)) res = isNotFoundResponse(res);
		if (!isServerFn && (unwrapped instanceof Response || unwrapped === null || typeof unwrapped !== "object")) return unwrapped;
		if (unwrapped instanceof Response) {
			if (isRedirect(unwrapped)) return unwrapped;
			unwrapped.headers.set(X_TSS_RAW_RESPONSE, "true");
			return unwrapped;
		}
		return serializeResult(res, request.signal, serovalPlugins);
	} catch (error) {
		if (error instanceof Response) return error;
		if (isNotFound(error)) return isNotFoundResponse(error);
		console.error("Server Fn Error!", error);
		const serializedError = JSON.stringify(await toCrossJSONAsync(error, {
			refs: /* @__PURE__ */ new Map(),
			plugins: serovalPlugins
		}));
		const response = getResponse();
		const headers = {
			"Content-Type": "application/json",
			[X_TSS_SERIALIZED]: "true"
		};
		try {
			return new Response(serializedError, {
				status: response.status ?? 500,
				statusText: response.statusText,
				headers
			});
		} catch {
			return new Response(serializedError, {
				status: 500,
				statusText: "",
				headers
			});
		}
	}
};
/**
* Serializes a server-function result. A result that Seroval completes
* synchronously without RawStreams becomes plain JSON; everything else is a
* framed response whose records and raw streams are multiplexed in order.
*/
function serializeResult(res, signal, plugins) {
	const alsResponse = getResponse();
	const initialRecords = [];
	let initialBytes = 0;
	const pendingRawStreams = [];
	let done = false;
	let initialParsed = false;
	let serializationFailure;
	let disposeSerialization;
	let onParse = (value, initial) => {
		if (serializationFailure) return;
		initialParsed ||= initial;
		const record = encodeSerializationRecord(value);
		if (exceedsPendingSerializationLimit(record, initialRecords.length, initialBytes)) {
			serializationFailure = [/* @__PURE__ */ new Error("Server function serialization exceeded its pending output limit")];
			return;
		}
		initialRecords.push(record);
		initialBytes += record.byteLength;
	};
	let onDone = () => {
		if (initialParsed) done = true;
	};
	let onError = (error) => {
		serializationFailure ??= [error];
	};
	const rawStreamPlugin = createRawStreamRPCPlugin((id, stream) => {
		if (serializationFailure) {
			cancelRawStream(stream, serializationFailure[0]);
			return;
		}
		if (id > 1024) {
			const error = /* @__PURE__ */ new Error(`Too many raw streams in framed response (max ${MAX_FRAMED_STREAMS})`);
			cancelRawStream(stream, error);
			onError(error);
			return;
		}
		pendingRawStreams.push({
			id,
			stream
		});
	});
	const dispose = toCrossJSONStream(res, {
		refs: /* @__PURE__ */ new Map(),
		plugins: [rawStreamPlugin, ...plugins],
		onParse(value, initial) {
			onParse(value, initial);
		},
		onDone() {
			onDone();
		},
		onError: (error) => {
			onError(error);
		}
	});
	if (serializationFailure) {
		runSerializationCleanup(dispose);
		for (const registration of pendingRawStreams) cancelRawStream(registration.stream, serializationFailure[0]);
		throw serializationFailure[0];
	}
	if (!done) disposeSerialization = dispose;
	if (done && pendingRawStreams.length === 0 && initialRecords.length === 1) return new Response(initialRecords[0], {
		status: alsResponse.status,
		statusText: alsResponse.statusText,
		headers: {
			"Content-Type": "application/json",
			[X_TSS_SERIALIZED]: "true"
		}
	});
	if (done && initialRecords.length === 1) {
		const json = initialRecords[0];
		if (json.byteLength > 16777216) {
			const error = /* @__PURE__ */ new Error("Server function serialization exceeded its pending output limit");
			for (const registration of pendingRawStreams) cancelRawStream(registration.stream, error);
			throw error;
		}
		const rawStreams = pendingRawStreams.splice(0);
		initialRecords.length = 0;
		return createFramedResponse(new ReadableStream({
			start(controller) {
				controller.enqueue({
					json,
					rawStreams
				});
				controller.close();
			},
			cancel(reason) {
				for (const registration of rawStreams) cancelRawStream(registration.stream, reason);
			}
		}), { signal });
	}
	const { readable, writable } = new TransformStream();
	const writer = writable.getWriter();
	const recordAbortController = new AbortController();
	let pendingBytes = 0;
	const pendingRecords = /* @__PURE__ */ new Set();
	const abortRecordStream = (error) => {
		if (serializationFailure) return;
		serializationFailure = [error];
		const disposeCurrentSerialization = disposeSerialization;
		disposeSerialization = void 0;
		for (const registration of pendingRawStreams.splice(0)) cancelRawStream(registration.stream, error);
		for (const record of pendingRecords) for (const registration of record.rawStreams) cancelRawStream(registration.stream, error);
		pendingRecords.clear();
		recordAbortController.abort(error);
		writer.abort(error).catch(() => {});
		if (disposeCurrentSerialization) runSerializationCleanup(disposeCurrentSerialization);
	};
	const writeRecord = (json, rawStreams) => {
		if (serializationFailure) {
			for (const registration of rawStreams) cancelRawStream(registration.stream, serializationFailure[0]);
			return false;
		}
		if (json.byteLength > 16777216 || exceedsPendingSerializationLimit(json, pendingRecords.size, pendingBytes)) {
			const error = /* @__PURE__ */ new Error("Server function serialization exceeded its pending output limit");
			for (const registration of rawStreams) cancelRawStream(registration.stream, error);
			onError(error);
			return false;
		}
		pendingBytes += json.byteLength;
		const record = {
			json,
			rawStreams
		};
		pendingRecords.add(record);
		writer.write(record).then(() => {
			pendingRecords.delete(record);
			pendingBytes -= json.byteLength;
		}, (error) => {
			const stillOwned = pendingRecords.delete(record);
			pendingBytes -= json.byteLength;
			if (stillOwned) for (const registration of rawStreams) cancelRawStream(registration.stream, error);
		});
		return true;
	};
	onParse = (value) => {
		if (serializationFailure) return;
		writeRecord(encodeSerializationRecord(value), pendingRawStreams.splice(0));
	};
	onDone = () => {
		if (serializationFailure) return;
		disposeSerialization = void 0;
		writer.close().catch(() => {});
	};
	onError = (error) => {
		abortRecordStream(error);
	};
	const initialRawStreams = pendingRawStreams.splice(0);
	for (let index = 0; index < initialRecords.length; index++) {
		const isLast = index === initialRecords.length - 1;
		if (!writeRecord(initialRecords[index], isLast ? initialRawStreams : [])) {
			if (!isLast) for (const registration of initialRawStreams) cancelRawStream(registration.stream, serializationFailure[0]);
			initialRecords.length = 0;
			throw serializationFailure[0];
		}
	}
	initialRecords.length = 0;
	if (done) onDone();
	writer.closed.catch((error) => {
		abortRecordStream(error);
	});
	return createFramedResponse(readable, {
		signal: AbortSignal.any([recordAbortController.signal, signal]),
		onCancel: abortRecordStream
	});
	function createFramedResponse(records, options) {
		const multiplexedStream = createMultiplexedStream(records, options);
		try {
			return new Response(multiplexedStream, {
				status: alsResponse.status,
				statusText: alsResponse.statusText,
				headers: {
					"Content-Type": TSS_CONTENT_TYPE_FRAMED_VERSIONED,
					[X_TSS_SERIALIZED]: "true"
				}
			});
		} catch (error) {
			cancelRawStream(multiplexedStream, error);
			throw error;
		}
	}
}
function isNotFoundResponse(error) {
	const { headers, ...rest } = error;
	const response = new Response(JSON.stringify(rest), {
		status: 404,
		headers
	});
	response.headers.set("Content-Type", "application/json");
	return response;
}
var LINK_PARAM_TOKEN_RE = /^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/;
var PRELOAD_AS_VALUES = /* @__PURE__ */ new Set([
	"fetch",
	"font",
	"image",
	"script",
	"style",
	"track"
]);
function buildLinkParam(name, value) {
	if (value === void 0) return name;
	if (LINK_PARAM_TOKEN_RE.test(value)) return `${name}=${value}`;
	return `${name}=${JSON.stringify(value)}`;
}
function serializeEarlyHint(hint) {
	const parts = [`<${hint.href}>`, buildLinkParam("rel", hint.rel)];
	if (hint.as) parts.push(buildLinkParam("as", hint.as));
	if (hint.crossOrigin !== void 0) parts.push(buildLinkParam("crossorigin", hint.crossOrigin || void 0));
	if (hint.type) parts.push(buildLinkParam("type", hint.type));
	if (hint.integrity) parts.push(buildLinkParam("integrity", hint.integrity));
	if (hint.referrerPolicy) parts.push(buildLinkParam("referrerpolicy", hint.referrerPolicy));
	if (hint.fetchPriority) parts.push(buildLinkParam("fetchpriority", hint.fetchPriority));
	return parts.join("; ");
}
function getStringAttr(attrs, name, fallbackName) {
	const value = attrs?.[name] ?? (fallbackName ? attrs?.[fallbackName] : void 0);
	return typeof value === "string" ? value : void 0;
}
function getPreloadAs(attrs) {
	const as = getStringAttr(attrs, "as");
	return as && PRELOAD_AS_VALUES.has(as) ? as : void 0;
}
function addEarlyHintFetchAttrs(hint, attrs) {
	const crossOrigin = getStringAttr(attrs, "crossOrigin", "crossorigin");
	const type = getStringAttr(attrs, "type");
	const integrity = getStringAttr(attrs, "integrity");
	const referrerPolicy = getStringAttr(attrs, "referrerPolicy", "referrerpolicy");
	const fetchPriority = getStringAttr(attrs, "fetchPriority", "fetchpriority");
	if (crossOrigin !== void 0) hint.crossOrigin = crossOrigin;
	if (type) hint.type = type;
	if (integrity) hint.integrity = integrity;
	if (referrerPolicy) hint.referrerPolicy = referrerPolicy;
	if (fetchPriority) hint.fetchPriority = fetchPriority;
}
function linkAttrsToEarlyHint(attrs) {
	const href = getStringAttr(attrs, "href");
	const rel = getStringAttr(attrs, "rel");
	if (!href || !rel) return void 0;
	const relTokens = rel.split(/\s+/);
	let hintRel;
	let hintAs;
	if (relTokens.includes("modulepreload")) {
		hintRel = "modulepreload";
		hintAs = "script";
	} else if (relTokens.includes("stylesheet")) {
		hintRel = "preload";
		hintAs = "style";
	} else if (relTokens.includes("preload")) {
		hintAs = getPreloadAs(attrs);
		if (!hintAs) return void 0;
		hintRel = "preload";
	} else if (relTokens.includes("preconnect")) {
		hintRel = "preconnect";
		hintAs = void 0;
	} else if (relTokens.includes("dns-prefetch")) {
		hintRel = "dns-prefetch";
		hintAs = void 0;
	}
	if (!hintRel) return void 0;
	const hint = {
		href,
		rel: hintRel
	};
	if (hintAs) hint.as = hintAs;
	addEarlyHintFetchAttrs(hint, attrs);
	return hint;
}
function collectStaticHintsFromManifest(manifest, matchedRoutes) {
	const hints = [];
	for (const route of matchedRoutes) {
		const routeManifest = manifest.routes[route.id];
		if (!routeManifest) continue;
		for (const link of routeManifest.preloads ?? []) {
			const attrs = getScriptPreloadAttrs(manifest, link);
			const hint = {
				href: attrs.href,
				rel: attrs.rel,
				as: "script"
			};
			if (attrs.crossOrigin !== void 0) hint.crossOrigin = attrs.crossOrigin;
			hints.push(hint);
		}
		for (const link of routeManifest.css ?? []) {
			const stylesheetHref = getStylesheetHref(link);
			if (manifest.inlineCss?.styles[stylesheetHref] !== void 0) continue;
			const resolvedLink = resolveManifestCssLink(link);
			const hint = {
				href: stylesheetHref,
				rel: "preload",
				as: "style"
			};
			if (resolvedLink.crossOrigin !== void 0) hint.crossOrigin = resolvedLink.crossOrigin;
			hints.push(hint);
		}
	}
	return hints;
}
function collectDynamicHintsFromMatches(matches) {
	const hints = [];
	for (const match of matches) {
		const links = match.links;
		if (!Array.isArray(links)) continue;
		for (const link of links) {
			const hint = linkAttrsToEarlyHint(link);
			if (hint) hints.push(hint);
		}
	}
	return hints;
}
function createEarlyHintsEvent(opts) {
	const nextHints = [];
	const nextLinks = [];
	for (const hint of opts.hints) {
		const link = serializeEarlyHint(hint);
		if (opts.sentLinks.has(link)) continue;
		opts.sentLinks.add(link);
		opts.sentHints.push(hint);
		nextHints.push(hint);
		nextLinks.push(link);
	}
	if (!nextHints.length && opts.phase !== "dynamic") return void 0;
	return {
		phase: opts.phase,
		hints: nextHints,
		links: nextLinks,
		allHints: opts.sentHints.slice(),
		allLinks: Array.from(opts.sentLinks)
	};
}
function createResponseLinkHeaderEntries(opts) {
	for (const hint of opts.hints) {
		const link = serializeEarlyHint(hint);
		if (opts.sentLinks.has(link)) continue;
		opts.sentLinks.add(link);
		opts.entries.push({
			phase: opts.phase,
			hint,
			link
		});
	}
}
function getResponseLinkHeaderEntries(opts) {
	if (!opts.filter) return opts.entries.map((entry) => entry.link);
	try {
		const links = [];
		for (const entry of opts.entries) if (opts.filter(entry)) links.push(entry.link);
		return links;
	} catch (err) {
		console.error("Error filtering response Link headers:", err);
		return [];
	}
}
function notifyEarlyHints(phase, event, onEarlyHints) {
	try {
		const result = onEarlyHints(event);
		if (result) Promise.resolve(result).catch((err) => {
			console.error(`Error sending ${phase} early hints:`, err);
		});
	} catch (err) {
		console.error(`Error sending ${phase} early hints:`, err);
	}
}
function getResponseLinkHeaderFilter(responseLinkHeader) {
	if (typeof responseLinkHeader !== "object") return;
	return responseLinkHeader.filter;
}
function appendResponseLinkHeaders(opts) {
	for (const link of getResponseLinkHeaderEntries(opts)) opts.responseHeaders.append("Link", link);
}
function collectResponseLinkHeaderEntries(opts) {
	for (let index = 0; index < opts.event.hints.length; index++) opts.entries.push({
		phase: opts.phase,
		hint: opts.event.hints[index],
		link: opts.event.links[index]
	});
}
function collectEarlyHintsPhase(opts) {
	const event = opts.onEarlyHints ? createEarlyHintsEvent({
		phase: opts.phase,
		hints: opts.hints,
		sentLinks: opts.sentLinks,
		sentHints: opts.sentHints
	}) : void 0;
	if (event) notifyEarlyHints(opts.phase, event, opts.onEarlyHints);
	if (!opts.responseLinkHeaderEntries) return;
	if (event) {
		collectResponseLinkHeaderEntries({
			phase: opts.phase,
			event,
			entries: opts.responseLinkHeaderEntries
		});
		return;
	}
	createResponseLinkHeaderEntries({
		phase: opts.phase,
		hints: opts.hints,
		sentLinks: opts.sentLinks,
		entries: opts.responseLinkHeaderEntries
	});
}
function createEarlyHintsCollector(opts) {
	if (!opts?.onEarlyHints && !opts?.responseLinkHeader) return;
	const sentLinks = /* @__PURE__ */ new Set();
	const sentHints = opts.onEarlyHints ? new Array() : void 0;
	const responseLinkHeaderEntries = opts.responseLinkHeader ? new Array() : void 0;
	const responseLinkHeaderFilter = getResponseLinkHeaderFilter(opts.responseLinkHeader);
	return {
		collectStatic: ({ manifest, matchedRoutes }) => {
			if (!matchedRoutes?.length) return;
			collectEarlyHintsPhase({
				phase: "static",
				hints: collectStaticHintsFromManifest(manifest, matchedRoutes),
				sentLinks,
				sentHints,
				onEarlyHints: opts.onEarlyHints,
				responseLinkHeaderEntries
			});
		},
		collectDynamic: (matches) => {
			collectEarlyHintsPhase({
				phase: "dynamic",
				hints: collectDynamicHintsFromMatches(matches),
				sentLinks,
				sentHints,
				onEarlyHints: opts.onEarlyHints,
				responseLinkHeaderEntries
			});
		},
		appendResponseHeaders: (headers) => {
			if (!responseLinkHeaderEntries?.length) return;
			appendResponseLinkHeaders({
				responseHeaders: headers,
				entries: responseLinkHeaderEntries,
				filter: responseLinkHeaderFilter
			});
		}
	};
}
function normalizeTransformAssetResult(result) {
	if (typeof result === "string") return { href: result };
	return result;
}
function escapeCssString(value) {
	return value.replace(/\\/g, "\\\\").replace(/"/g, "\\\"").replace(/\n/g, "\\a ").replace(/\r/g, "\\d ").replace(/\f/g, "\\c ");
}
async function transformInlineCssTemplate(options) {
	const { strings, urls } = options.template;
	if (strings.length !== urls.length + 1) throw new Error(`TanStack Start inlineCss template for ${options.stylesheetHref} is invalid`);
	let css = strings[0];
	for (let index = 0; index < urls.length; index++) {
		const transformed = normalizeTransformAssetResult(await options.transformFn({
			kind: "css-url",
			url: urls[index],
			stylesheetHref: options.stylesheetHref
		}));
		css += escapeCssString(transformed.href) + strings[index + 1];
	}
	return css;
}
async function transformInlineCssStyles(inlineCss, transformFn) {
	const transformedStyles = {};
	const transformedEntries = await Promise.all(Object.entries(inlineCss.styles).map(async ([stylesheetHref, css]) => {
		const template = inlineCss.templates?.[stylesheetHref];
		return [stylesheetHref, template ? await transformInlineCssTemplate({
			stylesheetHref,
			template,
			transformFn
		}) : css];
	}));
	for (const [stylesheetHref, css] of transformedEntries) transformedStyles[stylesheetHref] = css;
	return {
		styles: transformedStyles,
		...inlineCss.templates ? { templates: inlineCss.templates } : {}
	};
}
function resolveTransformAssetsCrossOrigin(config, kind) {
	if (!config) return void 0;
	if (typeof config === "string") return config;
	return config[kind];
}
function isObjectShorthand(transform) {
	return "prefix" in transform;
}
function resolveTransformAssetsConfig(transform) {
	if (typeof transform === "string") {
		const prefix = transform;
		return {
			type: "transform",
			transformFn: ({ url }) => ({ href: `${prefix}${url}` }),
			cache: true
		};
	}
	if (typeof transform === "function") return {
		type: "transform",
		transformFn: transform,
		cache: true
	};
	if (isObjectShorthand(transform)) {
		const { prefix, crossOrigin } = transform;
		return {
			type: "transform",
			transformFn: ({ url, kind }) => {
				const href = `${prefix}${url}`;
				if (kind === "css-url") return { href };
				const co = resolveTransformAssetsCrossOrigin(crossOrigin, kind);
				return co ? {
					href,
					crossOrigin: co
				} : { href };
			},
			cache: true
		};
	}
	if ("createTransform" in transform && transform.createTransform) return {
		type: "createTransform",
		createTransform: transform.createTransform,
		cache: transform.cache !== false
	};
	return {
		type: "transform",
		transformFn: typeof transform.transform === "string" ? (({ url }) => ({ href: `${transform.transform}${url}` })) : transform.transform,
		cache: transform.cache !== false
	};
}
function assignManifestLink(link, next) {
	if (typeof link === "string") return next.crossOrigin ? next : next.href;
	const nextLink = {
		...link,
		href: next.href
	};
	if (next.crossOrigin) nextLink.crossOrigin = next.crossOrigin;
	else delete nextLink.crossOrigin;
	return nextLink;
}
async function transformManifestAssets(source, transformFn, _opts) {
	const manifest = structuredClone(source);
	const inlineCssEnabled = _opts?.inlineCss !== false;
	const scriptTransforms = /* @__PURE__ */ new Map();
	const transformScript = (url) => {
		const cached = scriptTransforms.get(url);
		if (cached) return cached;
		const transformed = Promise.resolve(transformFn({
			url,
			kind: "script"
		})).then(normalizeTransformAssetResult);
		scriptTransforms.set(url, transformed);
		return transformed;
	};
	if (!inlineCssEnabled) delete manifest.inlineCss;
	else if (manifest.inlineCss) manifest.inlineCss = await transformInlineCssStyles(manifest.inlineCss, transformFn);
	for (const route of Object.values(manifest.routes)) {
		if (route.preloads?.length) route.preloads = await Promise.all(route.preloads.map(async (link) => {
			const result = await transformScript(resolveManifestAssetLink(link).href);
			return assignManifestLink(link, {
				href: result.href,
				crossOrigin: result.crossOrigin
			});
		}));
		if (route.css?.length && !manifest.inlineCss) route.css = await Promise.all(route.css.map(async (link) => {
			const result = normalizeTransformAssetResult(await transformFn({
				url: resolveManifestCssLink(link).href,
				kind: "stylesheet"
			}));
			return assignManifestLink(link, {
				href: result.href,
				crossOrigin: result.crossOrigin
			});
		}));
		if (route.scripts?.length) for (const script of route.scripts) {
			const src = script.attrs?.src;
			if (typeof src !== "string") continue;
			const result = await transformScript(src);
			script.attrs = {
				...script.attrs,
				src: result.href
			};
			if (result.crossOrigin) script.attrs.crossOrigin = result.crossOrigin;
			else delete script.attrs.crossOrigin;
		}
	}
	return manifest;
}
/**
* Builds a final ServerManifest without URL transforms. Used when no
* transformAssets option is provided.
*
* Returns a new manifest object so the cached base manifest is never mutated.
*/
function buildManifest(source, opts) {
	return {
		...source.scriptFormat ? { scriptFormat: source.scriptFormat } : {},
		...opts?.inlineCss !== false && source.inlineCss ? { inlineCss: structuredClone(source.inlineCss) } : {},
		routes: { ...source.routes }
	};
}
function getStaticHandlerInlineCssDefault(handlerInlineCss) {
	if (typeof handlerInlineCss === "function") return;
	return handlerInlineCss ?? true;
}
async function resolveInlineCssForRequest(opts) {
	if (opts.requestInlineCss !== void 0) return opts.requestInlineCss;
	if (typeof opts.handlerInlineCss === "function") return await opts.handlerInlineCss({ request: opts.request });
	return opts.handlerInlineCss ?? true;
}
function createCachedBaseManifestLoader(loadBaseManifest) {
	let baseManifestPromise;
	return () => {
		if (!baseManifestPromise) baseManifestPromise = loadBaseManifest().catch((error) => {
			baseManifestPromise = void 0;
			throw error;
		});
		return baseManifestPromise;
	};
}
function createFinalManifestTransformResolver(transformAssets, opts) {
	const transformConfig = transformAssets !== void 0 ? resolveTransformAssetsConfig(transformAssets) : void 0;
	const cache = transformConfig ? transformConfig.cache : true;
	const warmup = !!transformAssets && typeof transformAssets === "object" && "warmup" in transformAssets && transformAssets.warmup === true;
	let cachedCreateTransformPromise;
	const clearCachedCreateTransform = () => {
		cachedCreateTransformPromise = void 0;
	};
	return {
		cache,
		warmup,
		clearCachedCreateTransform,
		getTransformFn: async (ctx) => {
			if (!transformConfig) return void 0;
			if (transformConfig.type !== "createTransform") return transformConfig.transformFn;
			if (!cache || !opts.cacheCreateTransform) return transformConfig.createTransform(ctx);
			if (!cachedCreateTransformPromise) cachedCreateTransformPromise = Promise.resolve(transformConfig.createTransform(ctx)).catch((error) => {
				clearCachedCreateTransform();
				throw error;
			});
			return cachedCreateTransformPromise;
		}
	};
}
function createFinalManifestResolver(opts) {
	const finalManifestCache = /* @__PURE__ */ new Map();
	const transformResolver = createFinalManifestTransformResolver(opts.transformAssets, { cacheCreateTransform: opts.cacheCreateTransform });
	const handlerDefaultInlineCss = getStaticHandlerInlineCssDefault(opts.inlineCss);
	const getRequestManifestOptions = async (requestOpts) => {
		const transformFn = await transformResolver.getTransformFn({
			warmup: false,
			request: requestOpts.request
		});
		const inlineCss = await resolveInlineCssForRequest({
			request: requestOpts.request,
			handlerInlineCss: opts.inlineCss,
			requestInlineCss: requestOpts.requestInlineCss
		});
		return {
			getBaseManifest: requestOpts.getBaseManifest,
			transformFn,
			cache: transformResolver.cache,
			inlineCss
		};
	};
	const resolveRequest = async (requestOpts, cache) => {
		return resolveFinalManifest({
			...await getRequestManifestOptions(requestOpts),
			finalManifestCache: cache
		});
	};
	return {
		warmup: ({ getBaseManifest }) => warmupFinalManifest({
			enabled: transformResolver.warmup,
			handlerDefaultInlineCss,
			cache: transformResolver.cache,
			finalManifestCache,
			getBaseManifest,
			getTransformFn: () => transformResolver.getTransformFn({ warmup: true }),
			onError: transformResolver.clearCachedCreateTransform
		}),
		resolveCached: (requestOpts) => resolveRequest(requestOpts, finalManifestCache),
		resolveUncached: (requestOpts) => resolveRequest(requestOpts, void 0)
	};
}
function getFinalManifestCacheKey(inlineCss) {
	return inlineCss ? "inline-css" : "linked-css";
}
function cacheFinalManifestPromise(cachedFinalManifestPromises, cacheKey, promise) {
	const cachedFinalManifestPromise = promise.catch((error) => {
		if (cachedFinalManifestPromises.get(cacheKey) === cachedFinalManifestPromise) cachedFinalManifestPromises.delete(cacheKey);
		throw error;
	});
	cachedFinalManifestPromises.set(cacheKey, cachedFinalManifestPromise);
	return cachedFinalManifestPromise;
}
function getOrCreateCachedFinalManifestPromise(cachedFinalManifestPromises, cacheKey, computeFinalManifest) {
	const cachedFinalManifestPromise = cachedFinalManifestPromises.get(cacheKey);
	if (cachedFinalManifestPromise) return cachedFinalManifestPromise;
	return cacheFinalManifestPromise(cachedFinalManifestPromises, cacheKey, Promise.resolve().then(computeFinalManifest));
}
async function buildFinalManifest(opts) {
	return opts.transformFn ? await transformManifestAssets(opts.base, opts.transformFn, { inlineCss: opts.inlineCss }) : buildManifest(opts.base, { inlineCss: opts.inlineCss });
}
async function resolveFinalManifest(opts) {
	const computeFinalManifest = async () => {
		return buildFinalManifest({
			base: await opts.getBaseManifest(),
			transformFn: opts.transformFn,
			inlineCss: opts.inlineCss
		});
	};
	if (opts.finalManifestCache && (!opts.transformFn || opts.cache)) return getOrCreateCachedFinalManifestPromise(opts.finalManifestCache, getFinalManifestCacheKey(opts.inlineCss), computeFinalManifest);
	return computeFinalManifest();
}
function warmupFinalManifest(opts) {
	if (!opts.enabled || opts.handlerDefaultInlineCss === void 0 || !opts.cache) return;
	const inlineCss = opts.handlerDefaultInlineCss;
	const warmupPromise = getOrCreateCachedFinalManifestPromise(opts.finalManifestCache, getFinalManifestCacheKey(inlineCss), async () => {
		const [base, transformFn] = await Promise.all([opts.getBaseManifest(), opts.getTransformFn()]);
		return buildFinalManifest({
			base,
			transformFn,
			inlineCss
		});
	});
	if (opts.onError) warmupPromise.catch(opts.onError);
	return warmupPromise;
}
var ServerFunctionSerializationAdapter = createSerializationAdapter({
	key: "$TSS/serverfn",
	test: (v) => {
		if (typeof v !== "function") return false;
		if (!(TSS_SERVER_FUNCTION in v)) return false;
		return !!v[TSS_SERVER_FUNCTION];
	},
	toSerializable: ({ serverFnMeta }) => ({ functionId: serverFnMeta.id }),
	fromSerializable: ({ functionId }) => {
		const fn = async (opts, signal) => {
			const serverFn = await getServerFnById(functionId, { origin: "client" });
			const result = await serverFn({
				data: opts?.data,
				context: opts?.context,
				method: serverFn.method ?? "GET"
			}, signal);
			if (result.error !== void 0) throw result.error;
			return result.result;
		};
		return fn;
	}
});
function getStartResponseHeaders(opts) {
	return mergeHeaders({ "Content-Type": "text/html; charset=utf-8" }, ..._getRenderedMatches(opts.router.stores.matches.get()).map((match) => {
		return match.headers;
	}));
}
var entriesPromise;
var defaultCsrfMiddleware = createCsrfMiddleware({ filter: (ctx) => ctx.handlerType === "serverFn" });
var getCachedBaseManifest = createCachedBaseManifestLoader(() => getStartManifest());
var getProdBaseManifest = () => getCachedBaseManifest();
var getBaseManifest = getProdBaseManifest;
var createEarlyHintsForRequest = createEarlyHintsCollector;
async function loadEntries() {
	const [routerEntry, startEntry, pluginAdapters] = await Promise.all([
		import("./router-DY2J-1D2.mjs").then((n) => n.t),
		import("./start-5Z2QO8AU.mjs"),
		import("./empty-plugin-adapters-D9UWiqvJ.mjs")
	]);
	return {
		routerEntry,
		startEntry,
		pluginAdapters
	};
}
function getEntries() {
	if (!entriesPromise) entriesPromise = loadEntries();
	return entriesPromise;
}
var ROUTER_BASEPATH = "/";
var SERVER_FN_BASE = "/_serverFn/";
var IS_PRERENDERING = process.env.TSS_PRERENDERING === "true";
var IS_SHELL_ENV = process.env.TSS_SHELL === "true";
var IS_DEV = false;
var ERR_NO_RESPONSE = IS_DEV ? `It looks like you forgot to return a response from your server route handler. If you want to defer to the app router, make sure to have a component set in this route.` : "Internal Server Error";
var ERR_NO_DEFER = IS_DEV ? `You cannot defer to the app router if there is no component defined on this route.` : "Internal Server Error";
function throwRouteHandlerError() {
	throw new Error(ERR_NO_RESPONSE);
}
function throwIfMayNotDefer() {
	throw new Error(ERR_NO_DEFER);
}
function getResponseFromResult(result) {
	return isSsrResponse(result) || result instanceof Response ? result : result?.response;
}
var responseBodySources = /* @__PURE__ */ new WeakMap();
function disposeResponseResult(result, reason) {
	const response = getResponseFromResult(result);
	if (isSsrResponse(response) || response instanceof Response) disposeSsrResponse(response, reason);
}
function hasResponseBody(value) {
	return value instanceof Response && value.body !== null;
}
function inheritsResponseOwnership(ownership, candidate) {
	return hasResponseBody(candidate) && (candidate.body === ownership.response.body || responseBodySources.get(candidate) === ownership.response);
}
function disposeResponseOwnership(ownership, reason) {
	const { response, sourceBody, streamResponse } = ownership;
	streamResponse?.dispose(reason);
	if (!streamResponse || response.body !== sourceBody) response.body.cancel(reason).catch(() => {});
}
function getOwnedResponse(ownership) {
	const { response, sourceBody, streamResponse } = ownership;
	if (!streamResponse) return response;
	if (streamResponse.response === response && response.body === sourceBody) return streamResponse;
	if (response.body === sourceBody) return {
		...streamResponse,
		response
	};
	return {
		...streamResponse,
		response,
		dispose(reason) {
			disposeResponseOwnership(ownership, reason);
		}
	};
}
function createLateResponseDisposer(signal) {
	return (result) => disposeResponseResult(result, signal.reason);
}
/**
* Compose middleware around a terminal response handler. With no middleware
* the terminal runs directly.
*/
async function executeMiddleware(middlewares, terminal, ctx, signal, terminalNext) {
	let index = -1;
	let responseOwnership;
	let settled = false;
	const disposeAbandonedResult = createLateResponseDisposer(signal);
	const setResponse = (response) => {
		const ssrResponse = isSsrResponse(response) ? response : void 0;
		const streamResponse = ssrResponse?.serverSsrCleanup === "stream" ? ssrResponse : void 0;
		const exposed = ssrResponse ? ssrResponse.response : response;
		const current = responseOwnership;
		if (settled) {
			if (exposed !== ctx.response) disposeResponseResult(response, "late middleware response");
			return;
		}
		if (current && current.response === exposed) current.streamResponse ??= streamResponse;
		else if (current && inheritsResponseOwnership(current, exposed)) {
			current.response = exposed;
			current.streamResponse ??= streamResponse;
		} else {
			if (current) disposeResponseOwnership(current, "middleware response replaced");
			if (hasResponseBody(exposed)) responseOwnership = {
				response: exposed,
				sourceBody: exposed.body,
				streamResponse
			};
			else responseOwnership = void 0;
		}
		ctx.response = exposed;
	};
	const reconcileCtxResponse = () => {
		if (ctx.response !== responseOwnership?.response) setResponse(ctx.response);
	};
	let nextPromise;
	function next(nextCtx) {
		const result = runNext(nextCtx);
		nextPromise = result;
		return result;
	}
	async function runNext(nextCtx) {
		signal.throwIfAborted();
		if (nextCtx) {
			if (nextCtx.context) ctx.context = safeObjectMerge(ctx.context, nextCtx.context);
			for (const key of Object.keys(nextCtx)) if (key === "response") setResponse(nextCtx.response);
			else if (key !== "context") ctx[key] = nextCtx[key];
		}
		index++;
		const isTerminal = index === middlewares.length;
		const middleware = index < middlewares.length ? middlewares[index] : isTerminal ? terminal : void 0;
		const middlewareNext = isTerminal && terminalNext ? terminalNext : next;
		if (!middleware) return ctx;
		let result;
		try {
			const pending = middleware({
				...ctx,
				next: middlewareNext
			});
			if (nextPromise && pending === nextPromise) {
				nextPromise = void 0;
				await pending;
				if (signal.aborted) throw signal.reason;
				return ctx;
			} else if (!isPromise(pending)) {
				result = pending;
				signal.throwIfAborted();
			} else result = await waitForReason(pending, signal, disposeAbandonedResult, disposeAbandonedResult);
		} catch (err) {
			reconcileCtxResponse();
			if (signal.aborted) {
				if (result !== void 0) disposeAbandonedResult(result);
				if (err !== signal.reason) disposeAbandonedResult(err);
				throw signal.reason;
			}
			if (err instanceof Response) {
				setResponse(err);
				return ctx;
			}
			throw err;
		}
		if (isTerminal && terminalNext && !result) throwRouteHandlerError();
		reconcileCtxResponse();
		if (result && result !== ctx) {
			const response = getResponseFromResult(result);
			if (response !== void 0 && response !== ctx.response) setResponse(response);
			if (response !== result && result.context && result.context !== ctx.context) ctx.context = safeObjectMerge(ctx.context, result.context);
		}
		return ctx;
	}
	try {
		await runNext();
		const response = ctx.response;
		if (!response) throwRouteHandlerError();
		reconcileCtxResponse();
		if (signal.aborted) throw signal.reason;
		settled = true;
		return responseOwnership ? getOwnedResponse(responseOwnership) : response;
	} catch (err) {
		settled = true;
		if (responseOwnership) disposeResponseOwnership(responseOwnership, signal.aborted ? signal.reason : err);
		throw err;
	}
}
/**
* Creates the TanStack Start request handler.
*
* @example Backwards-compatible usage (handler callback only):
* ```ts
* export default createStartHandler(defaultStreamHandler)
* ```
*
* @example With CDN URL rewriting:
* ```ts
* export default createStartHandler({
*   handler: defaultStreamHandler,
*   transformAssets: 'https://cdn.example.com',
* })
* ```
*
* @example With per-request URL rewriting:
* ```ts
* export default createStartHandler({
*   handler: defaultStreamHandler,
*   transformAssets: {
*     transform: ({ url }) => {
*       const cdnBase = getRequest().headers.get('x-cdn-base') || ''
*       return { href: `${cdnBase}${url}` }
*     },
*     cache: false,
*   },
* })
* ```
*/
function createStartHandler(cbOrOptions) {
	const handlerOptions = typeof cbOrOptions === "function" ? {} : cbOrOptions;
	const cb = typeof cbOrOptions === "function" ? cbOrOptions : cbOrOptions.handler;
	const finalManifestResolver = createFinalManifestResolver({
		...handlerOptions,
		cacheCreateTransform: true
	});
	const resolveManifestForRequest = finalManifestResolver.resolveCached;
	finalManifestResolver.warmup({ getBaseManifest: () => getBaseManifest(void 0) });
	const startRequestResolver = async (request, requestOpts) => {
		const signal = request.signal;
		let router;
		let routerPromise;
		let responseOwnsCleanup = false;
		try {
			signal.throwIfAborted();
			const { url, handledProtocolRelativeURL } = getNormalizedURL(request.url);
			const href = url.pathname + url.search + url.hash;
			const origin = url.origin;
			if (handledProtocolRelativeURL) return Response.redirect(url, 308);
			const entries = await waitForReason(getEntries(), signal);
			const isServerFnRequest = !!SERVER_FN_BASE && url.pathname.startsWith(SERVER_FN_BASE);
			const startInstance = entries.startEntry.startInstance;
			let startOptions;
			if (startInstance) {
				const pendingStartOptions = startInstance.getOptions();
				startOptions = isPromise(pendingStartOptions) ? await waitForReason(pendingStartOptions, signal) : pendingStartOptions;
				signal.throwIfAborted();
			} else startOptions = {};
			const { hasPluginAdapters, pluginSerializationAdapters } = entries.pluginAdapters;
			const serializationAdapters = [
				...startOptions.serializationAdapters || [],
				...hasPluginAdapters ? pluginSerializationAdapters : [],
				ServerFunctionSerializationAdapter
			];
			const requestStartOptions = {
				...startOptions,
				requestMiddleware: startInstance ? startOptions.requestMiddleware : isServerFnRequest ? [defaultCsrfMiddleware] : void 0,
				serializationAdapters
			};
			const flattenedRequestMiddlewares = requestStartOptions.requestMiddleware ? flattenMiddlewares(requestStartOptions.requestMiddleware) : [];
			const executedRequestMiddlewares = new Set(flattenedRequestMiddlewares);
			const getRouter = () => {
				routerPromise ??= (async () => {
					signal.throwIfAborted();
					const requestRouter = await waitForReason(entries.routerEntry.getRouter(), signal);
					let isShell = IS_SHELL_ENV;
					if (IS_PRERENDERING && !isShell) isShell = request.headers.get(HEADERS.TSS_SHELL) === "true";
					const history = createServerHistory(href);
					requestRouter.update({
						history,
						isShell,
						isPrerendering: IS_PRERENDERING,
						origin: requestRouter.options.origin ?? origin,
						defaultSsr: requestStartOptions.defaultSsr,
						serializationAdapters: [...requestStartOptions.serializationAdapters, ...requestRouter.options.serializationAdapters || []],
						basepath: ROUTER_BASEPATH
					});
					router = requestRouter;
					return requestRouter;
				})();
				return routerPromise;
			};
			const handlerType = isServerFnRequest ? "serverFn" : "router";
			const startContext = {
				getRouter,
				startOptions: requestStartOptions,
				request,
				executedRequestMiddlewares,
				handlerType
			};
			let terminal;
			if (isServerFnRequest) {
				const serverFnId = url.pathname.slice(SERVER_FN_BASE.length).split("/")[0];
				if (!serverFnId) throw new Error("Invalid server action param for serverFnId");
				terminal = ({ context }) => runWithStartContext({
					...startContext,
					contextAfterGlobalMiddlewares: context
				}, () => handleServerAction({
					request,
					context: requestOpts?.context,
					serverFnId
				}));
			} else {
				const executeRouter = async (serverContext, matchedRoutes) => {
					if (!/(^|,)\s*(\*\/\*|text\/html)/.test(request.headers.get("Accept") || "*/*")) return normalizeSsrResponse(Response.json({ error: "Only HTML requests are supported here" }, { status: 406 }));
					const manifest = await waitForReason(resolveManifestForRequest({
						request,
						requestInlineCss: requestOpts?.inlineCss,
						getBaseManifest: () => getBaseManifest(matchedRoutes)
					}), signal);
					const earlyHints = createEarlyHintsForRequest({
						onEarlyHints: requestOpts?.onEarlyHints,
						responseLinkHeader: requestOpts?.responseLinkHeader
					});
					earlyHints?.collectStatic({
						manifest,
						matchedRoutes
					});
					const routerInstance = await getRouter();
					attachRouterServerSsrUtils({
						router: routerInstance,
						manifest,
						getRequestAssets: () => getStartContext({ throwIfNotFound: false })?.requestAssets
					});
					routerInstance.options.additionalContext = { serverContext };
					await routerInstance.load({ _signal: signal });
					signal.throwIfAborted();
					if (routerInstance._serverResult?.type === "redirect") return normalizeSsrResponse(routerInstance._serverResult.redirect);
					earlyHints?.collectDynamic(_getRenderedMatches(routerInstance.stores.matches.get()));
					const ctx = getStartContext({ throwIfNotFound: false });
					await routerInstance.serverSsr.dehydrate({
						requestAssets: ctx?.requestAssets,
						signal
					});
					signal.throwIfAborted();
					const responseHeaders = getStartResponseHeaders({ router: routerInstance });
					earlyHints?.appendResponseHeaders(responseHeaders);
					signal.throwIfAborted();
					const disposeLate = createLateResponseDisposer(signal);
					return normalizeSsrResponse(await waitForReason(cb({
						request,
						router: routerInstance,
						responseHeaders
					}), signal, disposeLate, disposeLate));
				};
				terminal = ({ context }) => runWithStartContext({
					...startContext,
					contextAfterGlobalMiddlewares: context
				}, () => handleServerRoutes({
					getRouter,
					request,
					url,
					executeRouter,
					context,
					executedRequestMiddlewares
				}));
			}
			const middlewareResponse = await executeMiddleware(flattenedRequestMiddlewares.map((d) => d.options.server), terminal, {
				request,
				pathname: url.pathname,
				handlerType,
				context: createNullProtoObject(requestOpts?.context)
			}, signal);
			let result;
			try {
				result = await handleRedirectResponse(middlewareResponse, getRouter, signal, isServerFnRequest && request.headers.get("x-tsr-serverFn") === "true");
				if (request.method === "HEAD") result = stripSsrResponseBody(result, "HEAD body stripped");
			} catch (error) {
				disposeResponseResult(middlewareResponse, signal.aborted ? signal.reason : error);
				throw error;
			}
			bindSsrResponseToRequest(router, result, signal);
			signal.throwIfAborted();
			responseOwnsCleanup = result.serverSsrCleanup === "stream";
			return result.response;
		} finally {
			if (router?.serverSsr && !responseOwnsCleanup) router.serverSsr.cleanup();
		}
	};
	return requestHandler(startRequestResolver);
}
var relativeRedirectProtocols = /* @__PURE__ */ new Set();
async function handleRedirectResponse(response, getRouter, signal, serializeRedirect) {
	signal.throwIfAborted();
	const ssrResponse = normalizeSsrResponse(response);
	const redirect = ssrResponse.response;
	if (!isRedirect(redirect)) return ssrResponse;
	const opts = redirect.options;
	const href = redirect.headers.get("Location") || opts.href;
	if (!href && opts.to && typeof opts.to === "string" && !opts.to.startsWith("/")) throw new Error(`Server side redirects must use absolute paths via the 'href' or 'to' options. The redirect() method's "to" property accepts an internal path only. Use the "href" property to provide an external URL. Received: ${JSON.stringify(opts)}`);
	if (!href && [
		"params",
		"search",
		"hash"
	].some((d) => typeof opts[d] === "function")) throw new Error(`Server side redirects must use static search, params, and hash values and do not support functional values. Received functional values for: ${Object.keys(opts).filter((d) => typeof opts[d] === "function").map((d) => `"${d}"`).join(", ")}`);
	signal.throwIfAborted();
	if (href && !isDangerousProtocol(href, relativeRedirectProtocols)) {
		opts.href = href;
		redirect.headers.set("Location", href);
	} else {
		const router = await getRouter();
		signal.throwIfAborted();
		router.resolveRedirect(redirect);
	}
	if (serializeRedirect) {
		const redirectOptions = { ...opts };
		delete redirectOptions.headers;
		const responseHeaders = new Headers(redirect.headers);
		responseHeaders.set("content-type", "application/json");
		return replaceSsrResponse(ssrResponse, Response.json({
			...redirectOptions,
			isSerializedRedirect: true
		}, { headers: responseHeaders }), "redirect response replaced");
	}
	return ssrResponse;
}
function withParsedParams(handler, matchedRoutes) {
	if (!matchedRoutes.some((route) => route.options.params?.parse ?? route.options.parseParams)) return handler;
	return (ctx) => {
		const params = Object.assign(Object.create(null), ctx.params);
		for (const route of matchedRoutes) {
			const parse = route.options.params?.parse ?? route.options.parseParams;
			if (parse) Object.assign(params, parse(params));
		}
		return handler({
			...ctx,
			params
		});
	};
}
async function handleServerRoutes({ getRouter, request, url, executeRouter, context, executedRequestMiddlewares }) {
	const router = await getRouter();
	const pathname = executeRewriteInput(router.rewrite, url).pathname;
	const [matchedRoutes, rawParams, foundRoute] = router.getMatchedRoutes(pathname);
	const isExactMatch = foundRoute && rawParams["**"] === void 0;
	const routeMiddlewares = [];
	let terminalHandler = (ctx) => executeRouter(ctx.context, matchedRoutes);
	let terminalNext;
	for (const route of matchedRoutes) {
		const serverMiddleware = route.options.server?.middleware;
		if (serverMiddleware) {
			const flattened = flattenMiddlewares(serverMiddleware);
			for (const m of flattened) if (!executedRequestMiddlewares.has(m)) routeMiddlewares.push(m.options.server);
		}
	}
	const server = foundRoute?.options.server;
	if (server?.handlers && isExactMatch) {
		const handlers = typeof server.handlers === "function" ? server.handlers({ createHandlers: (d) => d }) : server.handlers;
		const requestMethod = request.method.toUpperCase();
		const handler = requestMethod === "HEAD" ? handlers["HEAD"] ?? handlers["GET"] ?? handlers["ANY"] : handlers[requestMethod] ?? handlers["ANY"];
		if (handler) {
			const mayDefer = !!foundRoute.options.component;
			if (typeof handler !== "function") {
				if (handler.middleware?.length) {
					const handlerMiddlewares = flattenMiddlewares(handler.middleware);
					for (const m of handlerMiddlewares) routeMiddlewares.push(m.options.server);
				}
			}
			const routeHandler = typeof handler === "function" ? handler : handler.handler;
			if (routeHandler) {
				const parsedHandler = withParsedParams(routeHandler, matchedRoutes);
				if (!mayDefer) {
					terminalHandler = parsedHandler;
					terminalNext = throwIfMayNotDefer;
				} else routeMiddlewares.push(parsedHandler);
			}
		}
	}
	return normalizeSsrResponse(await executeMiddleware(routeMiddlewares, terminalHandler, {
		request,
		context,
		params: rawParams,
		pathname,
		handlerType: "router"
	}, request.signal, terminalNext));
}
var fetch = createStartHandler(defaultStreamHandler);
function createServerEntry(entry) {
	return { async fetch(...args) {
		return await entry.fetch(...args);
	} };
}
var server_default = createServerEntry({ fetch });
//#endregion
export { ssr_exports as a, createServerEntry, server_default as default, getServerFnById as i, createServerFn as n, TSS_SERVER_FUNCTION as r, createMiddleware as t };

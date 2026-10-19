import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as Route } from "./router-0cz6p7l-.mjs";
import { n as CourseRoomPage } from "./page-BhAeM53e.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/vak._courseId-D0mkZ7_A.js
var import_jsx_runtime = require_jsx_runtime();
var SplitComponent = function VakRoute() {
	const { courseId } = Route.useParams();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CourseRoomPage, { courseId });
};
//#endregion
export { SplitComponent as component };

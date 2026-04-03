import { ORG_LIST } from "@admin-dashboard/_mock/assets";
import { OrgApi } from "@admin-dashboard/api/services/orgService";
import { delay, HttpResponse, http } from "msw";

const orgList = http.get(`/api${OrgApi.Org}`, async () => {
	await delay(1000);
	return HttpResponse.json({
		status: 0,
		message: "",
		data: ORG_LIST,
	});
});

export default [orgList];

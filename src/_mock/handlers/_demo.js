import { DemoApi } from "@admin-dashboard/api/services/demoService";
import { HttpResponse, http } from "msw";

const mockTokenExpired = http.post(`/api${DemoApi.TOKEN_EXPIRED}`, () => {
	return new HttpResponse(null, { status: 401 });
});

export default [mockTokenExpired];

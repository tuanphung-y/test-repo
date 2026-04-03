import { USER_LIST } from "@admin-dashboard/_mock/assets";
import Card from "@admin-dashboard/components/card";
import { useParams } from "@admin-dashboard/router/hooks";
import type { UserInfo } from "#admin-dashboard/entity";

const USERS: UserInfo[] = USER_LIST as UserInfo[];

export default function UserDetail() {
	const { id } = useParams();
	const user = USERS.find((user) => user.id === id);
	return (
		<Card>
			<p>这是用户{user?.username}的详情页面</p>
		</Card>
	);
}

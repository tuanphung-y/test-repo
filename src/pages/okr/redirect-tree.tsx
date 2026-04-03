import { Navigate } from "react-router";

/** Dùng lại khi menu cũ / DB còn trỏ tới route đã gỡ — chuyển về cây mục tiêu */
export default function OkrRedirectTree() {
	return <Navigate to="/okr/tree" replace />;
}

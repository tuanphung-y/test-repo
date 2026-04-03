import OkrShell from "../components/OkrShell";

export default function OkrOverviewPage() {
	return (
		<OkrShell>
			<div className="p-2">
				<div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
					<h2 className="text-lg font-semibold text-gray-900">OKR đang tắt</h2>
					<p className="mt-2 text-sm text-gray-600">
						Trang OKR tạm dừng (coming soon). Bạn có thể quay lại dashboard để làm việc bình thường.
					</p>
				</div>
			</div>
		</OkrShell>
	);
}

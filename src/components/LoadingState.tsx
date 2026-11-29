// 読み込み中のくるくる（見た目だけを担当。いつ出すかは親が決める）
// 最初の 1 秒は CSS で隠しておく（すぐ読み込めたときに、ちらつかないように）
export default function LoadingState() {
	return (
		<div className="loading-state" role="status" aria-live="polite">
			<span className="loading-state-spinner" aria-hidden="true" />
			{/* 画面には出さず、読み上げソフトにだけ伝える */}
			<span className="visually-hidden">読み込み中</span>
		</div>
	);
}

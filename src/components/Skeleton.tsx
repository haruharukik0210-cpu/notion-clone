// サイドバーのノートの一覧を読み込んでいる間に出す、グレーの棒（見た目だけを担当。いつ出すかは親が決める）
// 棒の長さを少しずつ変えて、本物の一覧に近い見た目にする
export default function Skeleton() {
	return (
		<div className="skeleton" role="status" aria-live="polite">
			<div className="skeleton-row">
				<span className="skeleton-icon" />
				<span className="skeleton-bar skeleton-bar--long" />
			</div>
			<div className="skeleton-row">
				<span className="skeleton-icon" />
				<span className="skeleton-bar skeleton-bar--medium" />
			</div>
			<div className="skeleton-row">
				<span className="skeleton-icon" />
				<span className="skeleton-bar skeleton-bar--short" />
			</div>
			<span className="visually-hidden">ノートを読み込み中</span>
		</div>
	);
}

// エラー・空のときに出す「文言＋（あれば）ボタン」（見た目だけを担当）
//
// 【見た目だけ書いてあります。props・型・条件はあなたが書く】
// - 大きさのクラス：feedback-state--large（詳細の中央） / feedback-state--small（サイドバー）
//   → 下の className の「feedback-state--large」の部分を、props で切り替える
// - 文言：「ノートを読み込めませんでした」の部分を、props で差し替える
// - ボタン：ないときは、button ごと出さない
//   （small のときは、CSS で「下線つきの文字」の見た目になる。HTML は同じ button のまま）
// - role="alert" はエラーのとき用。空（「ノートはまだありません」）のときにも付けるかは、あなたが決める

export type BtnVariant = "large" | "small";

type Props = {
	onRetry?: () => void;
	stateText?: string;
	btnVariant?: BtnVariant;
};

export default function FeedbackState({
	onRetry,
	stateText,
	btnVariant,
}: Props) {
	return (
		<div className={`feedback-state feedback-state--${btnVariant}`} role={onRetry ? "alert" : undefined} aria-live="polite">
			<p className="feedback-state-text">
				{stateText || "ノートを読み込めませんでした"}
			</p>
			{onRetry && (
				<button type="button" className="feedback-state-button" onClick={onRetry}>
					再読み込み
				</button>
			)}
		</div>
	);
}

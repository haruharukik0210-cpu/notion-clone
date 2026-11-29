// エラー・空のときに出す「文言＋（あれば）再読み込みボタン」
// - btnVariant：large（ノート詳細の中央） / small（サイドバーの中。ボタンは下線つきの文字の見た目）
// - stateText：省略すると「ノートを読み込めませんでした」
// - onRetry：渡したときだけボタンを出す。エラーのときだけ role="alert" で読み上げる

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
		<div
			className={`feedback-state feedback-state--${btnVariant}`}
			role={onRetry ? "alert" : undefined}
			aria-live="polite"
		>
			<p className="feedback-state-text">
				{stateText || "ノートを読み込めませんでした"}
			</p>
			{onRetry && (
				<button
					type="button"
					className="feedback-state-button"
					onClick={onRetry}
				>
					再読み込み
				</button>
			)}
		</div>
	);
}

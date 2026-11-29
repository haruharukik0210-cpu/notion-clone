import { useState } from "react";
import type { Note } from "../modules/notes/note.entity";

interface Props {
	initialData: Note;
	onTitleChange: (value: string) => void;
	readOnly?: boolean;
}
export default function TitleInput({
	initialData,
	onTitleChange,
	readOnly = false,
}: Props) {
	const [value, setValue] = useState(initialData.title ?? "無題");

	const handleInputChange = (value: string) => {
		setValue(value);
		onTitleChange(value);
	};
	return (
		<div className="title-input-container">
			<textarea
				className="title-input"
				aria-label="タイトル"
				value={value}
				readOnly={readOnly}
				onChange={(e) => handleInputChange(e.target.value)}
			/>
		</div>
	);
}

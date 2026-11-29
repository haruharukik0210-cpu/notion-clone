import { useCreateBlockNote } from "@blocknote/react";
import "@blocknote/mantine/style.css";
import { BlockNoteView } from "@blocknote/mantine";
import { ja } from "@blocknote/core/locales";
import { themeAtom } from "../modules/theme/theme.state";
import { useAtomValue } from "jotai";

interface Props {
	initialContent?: string | null;
	onChange: (value: string) => void;
	readOnly?: boolean;
}

export function Editor({ initialContent, onChange, readOnly = false }: Props) {
	const theme = useAtomValue(themeAtom);

	const editor = useCreateBlockNote({
		dictionary: ja,
		// 読み上げソフトに「ここは本文の入力欄」と伝える名前
		domAttributes: { editor: { "aria-label": "本文" } },
		initialContent: initialContent ? JSON.parse(initialContent) : undefined,
	});

	return (
		<div>
			<BlockNoteView
				theme={theme}
				editor={editor}
				editable={!readOnly}
				onChange={() => onChange(JSON.stringify(editor.document))}
			/>
		</div>
	);
}

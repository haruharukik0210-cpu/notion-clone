import Item from "./Item";
import NoteList from "../NoteList";
import UserItem from "./UserItem";
import { FiPlus, FiSearch, FiTrash2 } from "react-icons/fi";
import { useNoteStore } from "../../modules/notes/notes.state";
import { noteRepository } from "../../modules/notes/note.repository";
import { useNavigate } from "react-router-dom";
import { useAtom, useAtomValue } from "jotai";
import { themeAtom } from "../../modules/theme/theme.state";
import GuestBanner from "../GuestBanner";
import { currentUserAtom } from "../../modules/auth/current-user.state";
import ThemeToggle from "./ThemeToggle";
import FavoriteList from "../FavoriteList";
import Skeleton from "../Skeleton";
import FeedbackState from "../FeedbackState";

export type NotesStatus = "loading" | "success" | "error";

interface Props {
	onSearchClick?: () => void;
	onTrashClick?: () => void;
	status: NotesStatus;
	// スマホで引き出しを開いているか・閉じるとき
	isOpen?: boolean;
	onClose?: () => void;
}

export default function SideBar({
	onSearchClick,
	onTrashClick,
	status,
	isOpen = false,
	onClose,
}: Props) {
	const noteStore = useNoteStore();
	const currentUser = useAtomValue(currentUserAtom);
	const favoriteNotes = noteStore.getAll().filter((note) => note.isFavorite);
	const navigate = useNavigate();
	const [theme, setTheme] = useAtom(themeAtom);

	const createNote = async () => {
		try {
			const newNote = await noteRepository.create({});
			noteStore.set([newNote]);
			navigate(`/notes/${newNote.id}`);
		} catch (error) {
			console.error(error);
			alert("ノートの作成に失敗しました。");
		}
	};

	const toggleTheme = () => {
		setTheme((prev) => (prev === "light" ? "dark" : "light"));
	};

	const moveToDetail = (noteId: number) => {
		navigate(`/notes/${noteId}`);
	};

	return (
		<>
			<aside id="sidebar" className={`sidebar ${isOpen ? "is-open" : ""}`}>
				<div>
					{currentUser?.isGuest && <GuestBanner />}
					<div>
						<UserItem />
						<Item label="検索" icon={FiSearch} onClick={onSearchClick} />
						<ThemeToggle theme={theme} onToggle={toggleTheme} />
					</div>
					<div className="sidebar-spacer">
						{favoriteNotes.length > 0 && (
							<FavoriteList notes={favoriteNotes} onItemSelect={moveToDetail} />
						)}
						<p className="sidebar-section-heading">プライベート</p>
						{status === "loading" ? (
							<Skeleton />
						) : status === "error" ? (
							<FeedbackState
								onRetry={() => window.location.reload()}
								btnVariant="small"
							/>
						) : (
							<NoteList />
						)}
						<Item label="ノートを作成" icon={FiPlus} onClick={createNote} />
						<Item label="ゴミ箱" icon={FiTrash2} onClick={onTrashClick} />
					</div>
				</div>
			</aside>
			<div className="sidebar-placeholder"></div>
			{/* スマホで引き出しを開いているときの、うしろの暗い幕。押すと閉じる */}
			{isOpen && (
				<div
					className="sidebar-backdrop"
					onClick={onClose}
					aria-hidden="true"
				/>
			)}
		</>
	);
}

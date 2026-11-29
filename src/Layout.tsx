import SideBar from "./components/SideBar";
import SearchModal from "./components/SearchModal";
import "./styles/layout.css";
import { Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import { FiMenu } from "react-icons/fi";
import { useAtomValue } from "jotai";
import { currentUserAtom } from "./modules/auth/current-user.state";
import { useEffect, useState } from "react";
import { useNoteStore } from "./modules/notes/notes.state";
import { noteRepository } from "./modules/notes/note.repository";
import { getNotePath } from "./modules/notes/notes.utils";
import type { Note } from "./modules/notes/note.entity";
import TrashModal from "./components/TrashModal";
import type { NotesStatus } from "./components/SideBar";

export default function Layout() {
	const currentUser = useAtomValue(currentUserAtom);
	const [status, setStatus] = useState<NotesStatus>("loading");
	const noteStore = useNoteStore();
	// set だけを取り出す（noteStore 自体は毎回新しくなるが、set は useCallback で変わらない）
	const { set: setNoteStore } = noteStore;
	const [isShowModal, setIsShowModal] = useState(false);
	const [searchResult, setSearchResult] = useState<Note[]>([]);
	const [isOpen, setIsOpen] = useState(false);
	const [notes, setNotes] = useState<Note[]>([]);
	const navigate = useNavigate();

	// スマホでサイドバー（引き出し）を開いているか
	const [isSidebarOpen, setIsSidebarOpen] = useState(false);
	// ページ（URL）が変わったら、引き出しを閉じる
	// 「前のページ」を覚えておき、描画中に比べる（React 公式の「props が変わったときに state を調整する」書き方）
	const location = useLocation();
	const [prevPathname, setPrevPathname] = useState(location.pathname);
	if (location.pathname !== prevPathname) {
		setPrevPathname(location.pathname);
		setIsSidebarOpen(false);
	}

	useEffect(() => {
		const fetchNotes = async () => {
			try {
				const notes = await noteRepository.find();
				const favoriteNotes = await noteRepository.findFavorites();
				setNoteStore(notes);
				setNoteStore(favoriteNotes);
				setStatus("success");
			} catch (error) {
				console.error(error);
				setStatus("error");
			}
		};
		fetchNotes();
	}, [setNoteStore]);

	const searchNotes = async (keyword: string) => {
		try {
			const notes = await noteRepository.find({ keyword });
			noteStore.set(notes);
			setSearchResult(notes);
		} catch (error) {
			console.error(error);
			alert("検索に失敗しました。");
		}
	};

	const moveToDetail = (noteId: number) => {
		navigate(`/notes/${noteId}`);
		setIsShowModal(false);
	};

	const onItemSelect = (noteId: number) => {
		navigate(`/notes/${noteId}`);
		setIsOpen(false);
	};

	const fetchTrash = async () => {
		const archivedNotes = await noteRepository.findTrash();
		setNotes(archivedNotes);
	};

	const onTrashClick = async () => {
		try {
			await fetchTrash();
			setIsOpen(true);
		} catch (error) {
			console.error(error);
			alert("ゴミ箱の読み込みに失敗しました。");
		}
	};

	const onDelete = async (noteId: number) => {
		if (!confirm("このノートを完全に削除しますか？元に戻せません。")) return;
		try {
			await noteRepository.delete(noteId);
			noteStore.delete(noteId);
			await fetchTrash();
		} catch (error) {
			console.error(error);
			alert("ノートの削除に失敗しました。");
		}
	};

	const onRestore = async (noteId: number) => {
		try {
			const restoredNote = await noteRepository.restore(noteId);
			noteStore.set([restoredNote]);
			await fetchTrash();
		} catch (error) {
			console.error(error);
			alert("ノートの復元に失敗しました。");
		}
	};

	const getPath = (note: Note): string => {
		// 親は「ゴミ箱の一覧」か「サイドバーのストア」のどちらかにいるので、まとめてから渡す
		const allNotes = [...notes, ...noteStore.getAll()];
		return getNotePath(allNotes, note);
	};

	if (!currentUser) return <Navigate to="/signin" replace />;

	return (
		<div className="layout-container">
			<SideBar
				onSearchClick={() => setIsShowModal(true)}
				onTrashClick={onTrashClick}
				status={status}
				isOpen={isSidebarOpen}
				onClose={() => setIsSidebarOpen(false)}
			/>
			<main className="layout-main">
				{/* スマホのときだけ出す上のバー（CSS で出し分け） */}
				<header className="mobile-header">
					<button
						type="button"
						className="mobile-menu-button"
						aria-label="メニューを開く"
						aria-expanded={isSidebarOpen}
						aria-controls="sidebar"
						onClick={() => setIsSidebarOpen(true)}
					>
						<FiMenu size={20} />
					</button>
				</header>
				<Outlet />
			</main>
			<SearchModal
				isOpen={isShowModal}
				onClose={() => setIsShowModal(false)}
				notes={searchResult}
				onKeywordChange={searchNotes}
				onItemSelect={moveToDetail}
			/>
			<TrashModal
				onClose={() => setIsOpen(false)}
				isOpen={isOpen}
				notes={notes}
				onDelete={onDelete}
				onItemSelect={onItemSelect}
				onRestore={onRestore}
				getPath={getPath}
			/>
		</div>
	);
}

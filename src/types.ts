export type SortBy = "filename" | "size" | "creationDate" | "modificationDate";

export type Order = "asc" | "desc";

export type ViewMode = "list" | "grid";

export type EntryType = "file" | "folder";

export interface Entry {
	name: string;
	/** Path relative to the storage root, with "/" separators. */
	path: string;
	/** Relative path of the folder that contains the entry ("" for the root). */
	parent: string;
	type: EntryType;
	size: number;
	/** Number of direct children, only for folders. */
	items: number | null;
	creationDate: string;
	modificationDate: string;
}

export interface StorageStats {
	files: number;
	folders: number;
	bytes: number;
	disk: { total: number; free: number } | null;
}

export interface ServerInfo {
	url: string;
	maxUploadBytes: number;
	/** True on the computer running the server (host-only tools are shown there only). */
	isHost: boolean;
	/** Absolute path of the shared folder. */
	storagePath: string;
}

export interface HostFolder {
	name: string;
	path: string;
}

export interface HostFolderListing {
	path: string;
	parent: string | null;
	folders: HostFolder[];
	roots: (HostFolder & { kind: "home" | "drive" })[];
	current: string;
}

export interface SharedClipboard {
	text: string;
	updatedAt: string | null;
}

export type UploadStatus = "uploading" | "done" | "error" | "canceled";

export interface UploadTask {
	id: number;
	names: string[];
	loaded: number;
	total: number;
	status: UploadStatus;
	error?: string;
	startedAt: number;
	controller: AbortController;
}

export type Dialog =
	| { kind: "newFolder" }
	| { kind: "rename"; entry: Entry }
	| { kind: "delete"; paths: string[] }
	| { kind: "duplicate"; entry: Entry }
	/** Without `destination` the user picks a folder first; with it (drag & drop) it goes straight to confirming. */
	| { kind: "move"; paths: string[]; destination?: string }
	/** Phones: the "⋮" actions as a bottom sheet instead of a dropdown. */
	| { kind: "entryActions"; entry: Entry }
	| { kind: "qr" }
	| { kind: "shortcuts" }
	| { kind: "storage" }
	| { kind: "clipboard" };

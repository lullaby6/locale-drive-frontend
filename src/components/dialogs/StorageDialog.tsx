import { useEffect, useState } from "react";
import type { FormEvent, JSX } from "react";

import { Icon } from "@iconify/react";

import Modal from "@/components/Modal";
import { useT } from "@/i18n";
import * as api from "@/services/files";
import useGlobalStore from "@/store/global";
import { getAxiosRequestErrorMessage } from "@/utils/utils";

import type { HostFolderListing } from "@/types";

/** Compares paths the way the host does (Windows paths are case-insensitive). */
function samePath(a: string, b: string) {
	const normalize = (value: string) => value.replace(/[\\/]+$/, "").toLowerCase();
	return normalize(a) === normalize(b);
}

/**
 * Host only: pick which folder of the server computer is shared, by browsing its disk or
 * pasting a path. The choice is remembered for the next start.
 */
export default function StorageDialog({ onClose }: { onClose: () => void }): JSX.Element {
	const t = useT();
	const currentPath = useGlobalStore(state => state.info?.storagePath ?? "");
	const loading = useGlobalStore(state => state.loading);
	const changeStorage = useGlobalStore(state => state.changeStorage);

	const [listing, setListing] = useState<HostFolderListing | null>(null);
	const [browsing, setBrowsing] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [typedPath, setTypedPath] = useState("");
	const [missingPath, setMissingPath] = useState<string | null>(null);

	async function browse(path?: string) {
		setBrowsing(true);
		setError(null);
		setMissingPath(null);

		try {
			const result = await api.getHostFolders(path);
			setListing(result);
			setTypedPath(result.path);
		} catch (requestError: any) {
			// A typed path that doesn't exist can still be created and shared.
			if (requestError?.response?.data?.code === "FOLDER_MISSING" && path) setMissingPath(path);
			else setError(getAxiosRequestErrorMessage(requestError));
		} finally {
			setBrowsing(false);
		}
	}

	useEffect(() => {
		browse();
	}, []);

	function handleGo(event: FormEvent) {
		event.preventDefault();
		if (typedPath.trim()) browse(typedPath.trim());
	}

	async function share(path: string, create = false) {
		const result = await changeStorage(path, create);

		if (result === "ok") onClose();
		else if (result === "missing") setMissingPath(path);
	}

	const selectedPath = listing?.path ?? "";
	const alreadyShared = Boolean(listing) && samePath(selectedPath, currentPath);

	return (
		<Modal
			title={t.storage.title}
			icon="tabler:folder-cog"
			onClose={onClose}
			className="sm:max-w-2xl"
			actions={
				<>
					<button onClick={onClose} className="btn btn-subtle">
						{t.common.cancel}
					</button>
					<button
						onClick={() => share(selectedPath)}
						disabled={!listing || alreadyShared || loading || browsing || Boolean(missingPath)}
						className="btn btn-primary"
					>
						{loading ? <span className="loading loading-spinner loading-sm" /> : <Icon icon="tabler:folder-check" width="1em" height="1em" />}
						{t.storage.share}
					</button>
				</>
			}
		>
			<p className="text-sm opacity-70 -mt-1">{t.storage.hint}</p>

			<form onSubmit={handleGo} className="join w-full">
				<label className="input join-item w-full">
					<Icon icon="tabler:folder" width="1em" height="1em" className="opacity-50 shrink-0" />
					<input
						value={typedPath}
						onChange={event => {
							setTypedPath(event.target.value);
							setMissingPath(null);
						}}
						className="grow font-mono text-sm"
						aria-label={t.storage.pathLabel}
						spellCheck={false}
						autoComplete="off"
					/>
				</label>
				<button type="submit" className="btn btn-subtle join-item" disabled={browsing}>
					{t.storage.go}
				</button>
			</form>

			{listing && (
				<div className="flex flex-wrap gap-1.5 -mt-1">
					{listing.roots.map(root => (
						<button
							key={root.path}
							onClick={() => browse(root.path)}
							className={`btn btn-xs ${samePath(root.path, selectedPath) ? "btn-primary" : "btn-subtle"}`}
						>
							<Icon icon={root.kind === "home" ? "tabler:home" : "tabler:device-floppy"} width="1em" height="1em" />
							{root.kind === "home" ? t.storage.home : root.name}
						</button>
					))}
				</div>
			)}

			{missingPath ? (
				<div className="flex flex-col items-center gap-3 py-8 px-4 text-center rounded-field border border-subtle">
					<Icon icon="tabler:folder-question" width="1em" height="1em" className="text-4xl text-amber-400" />
					<p className="text-sm break-all">{t.storage.missing(missingPath)}</p>
					<button onClick={() => share(missingPath, true)} disabled={loading} className="btn btn-primary btn-sm">
						<Icon icon="tabler:folder-plus" width="1em" height="1em" />
						{t.storage.create}
					</button>
				</div>
			) : (
				<div className="flex flex-col h-72 overflow-y-auto rounded-field border border-subtle">
					{browsing && !listing ? (
						<div className="flex grow justify-center items-center">
							<span className="loading loading-spinner text-primary" />
						</div>
					) : error ? (
						<div className="flex flex-col grow justify-center items-center gap-2 px-4 text-center text-sm text-error">
							<Icon icon="tabler:alert-triangle" width="1em" height="1em" className="text-3xl" />
							{error}
						</div>
					) : listing ? (
						<ul className="flex flex-col p-1">
							{listing.parent && (
								<li>
									<button
										onClick={() => browse(listing.parent!)}
										className="flex items-center gap-3 w-full px-3 py-2 rounded-field text-left text-sm cursor-pointer hover:bg-base-content/5 opacity-70"
									>
										<Icon icon="tabler:arrow-up" width="1em" height="1em" className="shrink-0 text-lg" />
										{t.storage.up}
									</button>
								</li>
							)}

							{listing.folders.length === 0 && (
								<li className="flex flex-col items-center gap-2 py-10 text-sm opacity-60">
									<Icon icon="tabler:folder-off" width="1em" height="1em" className="text-3xl" />
									{t.storage.noFolders}
								</li>
							)}

							{listing.folders.map(folder => (
								<li key={folder.path}>
									<button
										onClick={() => browse(folder.path)}
										className="flex items-center gap-3 w-full px-3 py-2 rounded-field text-left text-sm cursor-pointer hover:bg-base-content/5"
									>
										<Icon icon="tabler:folder-filled" width="1em" height="1em" className="shrink-0 text-xl text-amber-400" />
										<span className="grow truncate">{folder.name}</span>
										{samePath(folder.path, currentPath) && (
											<span className="badge badge-soft badge-primary badge-sm shrink-0">{t.storage.current}</span>
										)}
										<Icon icon="tabler:chevron-right" width="1em" height="1em" className="shrink-0 opacity-40" />
									</button>
								</li>
							))}
						</ul>
					) : null}
				</div>
			)}

			{alreadyShared && (
				<p className="flex items-center gap-2 -mt-1 text-xs opacity-60">
					<Icon icon="tabler:info-circle" width="1em" height="1em" />
					{t.storage.alreadyShared}
				</p>
			)}
		</Modal>
	);
}

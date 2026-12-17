import { useCallback, useContext, useEffect, useState } from "react";
import { GlobalState } from "@/Data/Context";

/**
 * Loads the user list for one privilege, only when the component using it mounts
 * (the export panel is mounted on demand, so nothing is fetched for admins who never export).
 */
export default function useUserExportData(privilege) {
	const { getUsersForExport } = useContext(GlobalState);
	const [state, setState] = useState({ users: null, loading: true, error: false });
	const [tick, setTick] = useState(0);

	useEffect(() => {
		let cancelled = false;
		setState({ users: null, loading: true, error: false });
		(async () => {
			const list = await getUsersForExport(privilege);
			if (cancelled) return;
			setState(
				list
					? { users: list.filter(u => u?.privilege === privilege), loading: false, error: false }
					: { users: null, loading: false, error: true }
			);
		})();
		return () => {
			cancelled = true;
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [privilege, tick]);

	const reload = useCallback(() => setTick(t => t + 1), []);
	return { ...state, reload };
}

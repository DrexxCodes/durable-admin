import { useCallback, useEffect, useState } from "react";
import axios from "axios";

const message = e => e?.response?.data?.error?.[0]?.msg || e.message;

export default function usePlanGroups() {
	const [groups, setGroups] = useState([]);
	const [plans, setPlans] = useState([]);
	const [status, setStatus] = useState("Loading…");

	const load = useCallback(async () => {
		const [g, p] = await Promise.all([axios.get("/api/v1/data/groups"), axios.get("/api/v1/data/direct-bundles")]);
		setGroups(g.data.data);
		setPlans(p.data.data);
	}, []);

	const run = async action => {
		setStatus("Saving…");
		try {
			const { data } = await action();
			await load();
			setStatus(data.msg);
			return true;
		} catch (e) {
			setStatus(message(e));
			return false;
		}
	};

	useEffect(() => {
		load().then(() => setStatus("")).catch(e => setStatus(message(e)));
	}, [load]);

	return {
		groups,
		plans,
		status,
		save: body => run(() => axios.put("/api/v1/data/groups", body)),
		remove: code => run(() => axios.delete(`/api/v1/data/groups/${code}`)),
	};
}

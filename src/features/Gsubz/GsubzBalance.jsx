import React, { useCallback, useContext, useEffect, useState } from "react";
import axios from "axios";
import moment from "moment";
import { GlobalState } from "@/Data/Context";

/** Live balance of the GSUBZ wallet that pays for data, airtime and social media orders. */
const GsubzBalance = ({ className = "" }) => {
	const { numberWithCommas } = useContext(GlobalState);
	const [state, setState] = useState({ loading: true, balance: null, error: "", at: null });

	const load = useCallback(async () => {
		setState(s => ({ ...s, loading: true, error: "" }));
		try {
			const res = await axios.get("/api/v1/biller/gsubz/balance");
			setState({ loading: false, balance: Number(res.data?.data?.wallet_balance), error: "", at: new Date() });
		} catch (err) {
			setState(s => ({
				...s,
				loading: false,
				error: err?.response?.data?.error?.[0]?.msg || "Could not load the GSUBZ balance",
			}));
		}
	}, []);

	useEffect(() => {
		load();
	}, [load]);

	return (
		<div className={`rounded10 p-3 py-md-4 text-center ${className}`} style={{ background: "var(--brand-soft)" }}>
			<h3 className="Lexend fw-bold text-uppercase">GSUBZ</h3>
			<p className="mb-1">Wallet balance</p>
			<p className="Lexend fw-bold fs-4 mb-2" aria-live="polite">
				{state.balance === null
					? state.loading
						? "Loading..."
						: "—"
					: `₦ ${numberWithCommas(state.balance.toFixed(2))}`}
			</p>
			{state.error && <p className="text-danger small mb-2">{state.error}</p>}
			{state.at && !state.error && (
				<p className="text-muted small mb-2">Updated {moment(state.at).format("hh:mm:ss A")}</p>
			)}
			<button type="button" className="btn btn-primary1 px-4" onClick={load} disabled={state.loading}>
				{state.loading ? "Checking..." : "Refresh"}
			</button>
		</div>
	);
};

export default GsubzBalance;

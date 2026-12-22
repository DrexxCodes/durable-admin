import React, { useState } from "react";
import { useURL } from "@/Data/Config";
import { GSUBZ_WEBHOOK_PATH } from "@/features/Biller/constants";
import GsubzBalance from "./GsubzBalance";

/** Shown on the GSUBZ biller: which key goes where, the webhook URL to register, and the balance. */
const GsubzInfo = () => {
	const [copied, setCopied] = useState(false);
	const url = `${String(useURL || "").replace(/\/+$/, "")}${GSUBZ_WEBHOOK_PATH}`;

	const copy = async () => {
		try {
			await navigator.clipboard.writeText(url);
			setCopied(true);
			setTimeout(() => setCopied(false), 1800);
		} catch {
			/* clipboard blocked: the field is selectable */
		}
	};

	return (
		<div className="mb-4">
			<GsubzBalance className="mb-3" />
			<div className="p-3 border rounded-3">
				<label className="fw-bold mb-1">GSUBZ setup</label>
				<small className="d-block text-muted">
					Put your GSUBZ API key (starts with <code>ap_</code>) in &ldquo;Api key&rdquo; and the webhook signing
					secret from the same GSUBZ page in &ldquo;Secret key&rdquo;, then save.
				</small>
				<label className="fw-bold mt-3 mb-1">Webhook URL</label>
				<div className="input-group">
					<input readOnly className="form-control" value={url} onFocus={e => e.target.select()} />
					<button type="button" className="btn btn-success2" onClick={copy}>
						{copied ? "Copied" : "Copy"}
					</button>
				</div>
				<small className="d-block mt-2 text-muted">
					Register this on your GSUBZ API key page. It completes pending orders and returns money to customers
					when GSUBZ refunds an order.
				</small>
			</div>
		</div>
	);
};

export default GsubzInfo;

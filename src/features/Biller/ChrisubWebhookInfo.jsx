import React, { useState } from "react";
import { useURL } from "@/Data/Config";
import { CHRISUB_WEBHOOK_PATH } from "./constants";

/**
 * Shown on the Chrisub biller: the URL to paste into Chrisub's dashboard (Developer -> Webhook URL).
 * Built from the same base URL the admin already uses to reach the backend.
 */
const ChrisubWebhookInfo = () => {
	const [copied, setCopied] = useState(false);
	const url = `${String(useURL || "").replace(/\/+$/, "")}${CHRISUB_WEBHOOK_PATH}`;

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
		<div className="mb-4 p-3 border rounded-3">
			<label className="fw-bold mb-1">Chrisub webhook URL</label>
			<div className="input-group">
				<input
					readOnly
					className="form-control"
					value={url}
					onFocus={e => e.target.select()}
				/>
				<button type="button" className="btn btn-success2" onClick={copy}>
					{copied ? "Copied" : "Copy"}
				</button>
			</div>
			<small className="d-block mt-2 text-muted">
				Paste this in your Chrisub account (Developer &rarr; Webhook URL). Chrisub calls it when an
				order turns successful or failed, and Durable settles the order (refunding the customer on
				failure).
			</small>
		</div>
	);
};

export default ChrisubWebhookInfo;

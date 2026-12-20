import React, { useState } from "react";
import { useURL } from "@/Data/Config";
import { FIREDATA_WEBHOOK_PATH } from "./constants";

/**
 * Shown on the FireData biller: how to fill the form, and the webhook URL to paste into FireData's dashboard.
 * The "Second API key" is the webhook secret, so it is part of the URL.
 */
const FiredataInfo = ({ secret }) => {
	const [copied, setCopied] = useState(false);
	const base = `${String(useURL || "").replace(/\/+$/, "")}${FIREDATA_WEBHOOK_PATH}`;
	const url = secret ? `${base}?key=${encodeURIComponent(secret)}` : "";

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
			<label className="fw-bold mb-1">FireData setup</label>
			<small className="d-block text-muted">
				Enter your FireData <strong>username</strong> in &ldquo;Auth email&rdquo; and your FireData{" "}
				<strong>password</strong> in &ldquo;Auth password&rdquo;. The access token is generated and
				renewed automatically (or paste a ready-made token in the API key field).
			</small>
			<label className="fw-bold mt-3 mb-1">FireData webhook URL</label>
			{url ? (
				<>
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
						Paste this in your FireData dashboard (webhook settings). FireData calls it when an
						order succeeds or fails, and Durable settles the order (refunding the customer on
						failure). Save the biller after changing the Second API key, then re-copy the URL.
					</small>
				</>
			) : (
				<small className="d-block text-muted">
					Set the &ldquo;Second API key&rdquo; to a long random string (it acts as the webhook
					password) and the URL will appear here. Without it, FireData callbacks are rejected.
				</small>
			)}
		</div>
	);
};

export default FiredataInfo;

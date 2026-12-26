import { ID_TYPES } from "./constants";
import { formatNaira } from "./utils";

export default function ConfirmStep({ state, debit, balance, agreed, onAgree }) {
	const amount = formatNaira(state.amount);
	const rows = [
		[ID_TYPES[state.type]?.label, state.user],
		balance != null && ["Current balance", formatNaira(balance)],
		balance != null && ["Balance after", formatNaira(Number(balance) + (debit ? -1 : 1) * Number(state.amount))],
		state.remark && ["Remark", state.remark],
	].filter(Boolean);

	return (
		<div className="mf-confirm">
			<p className="mf-lead">{debit ? "This will manually debit the user" : "This will manually fund the user with"}</p>
			<p className={`mf-amount ${debit ? "is-debit" : ""}`}>{amount}</p>
			<dl className="mf-rows">
				{rows.map(([label, value]) => (
					<div key={label}>
						<dt>{label}</dt>
						<dd>{value}</dd>
					</div>
				))}
			</dl>
			<label className="mf-ack">
				<input type="checkbox" checked={agreed} onChange={e => onAgree(e.target.checked)} />
				<span>
					I have checked the recipient, and I want to {debit ? "debit" : "fund"} <strong>{amount}</strong>.
				</span>
			</label>
		</div>
	);
}

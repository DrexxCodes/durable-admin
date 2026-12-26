import { NumericFormat } from "react-number-format";
import { ID_TYPES } from "./constants";

/** Fields only: the parent owns the <form>. Also used by the Transfer modal. */
export default function WalletForm({ state, textChange, user }) {
	const idType = ID_TYPES[state?.type];

	return (
		<div className="row mx-0">
			{!user && (
				<>
					<div className="form mb-3">
						<label htmlFor="type">Type</label>
						<select id="type" value={state?.type} onChange={textChange("type")} className="form-control rounded10 py-3 form-select">
							<option value="">Choose type</option>
							{Object.entries(ID_TYPES).map(([value, { label }]) => (
								<option key={value} value={value}>{label}</option>
							))}
						</select>
					</div>
					<div className="form mb-3">
						<label htmlFor="user">{idType?.label || "ID"}</label>
						<input
							id="user"
							type={idType?.inputType || "text"}
							value={state?.user ?? ""}
							onChange={textChange("user")}
							className="form-control rounded10 py-3"
							placeholder={idType?.placeholder || "1234567890"}
						/>
					</div>
				</>
			)}
			<div className="form mb-3">
				<label htmlFor="amount">Amount (₦)</label>
				{/* shows commas while typing; state keeps the plain number */}
				<NumericFormat
					id="amount"
					inputMode="decimal"
					thousandSeparator=","
					decimalScale={2}
					allowNegative={false}
					value={state?.amount ?? ""}
					onValueChange={({ value }, { source }) => {
						if (source === "event") textChange("amount")({ target: { value } });
					}}
					className="form-control rounded10 py-3"
					placeholder="2,000"
				/>
			</div>
			<div className="form mb-3">
				<label htmlFor="remark">Remark</label>
				<input id="remark" type="text" value={state?.remark ?? ""} onChange={textChange("remark")} className="form-control rounded10 py-3" placeholder="Optional" />
			</div>
		</div>
	);
}

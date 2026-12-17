import React, { useContext, useMemo, useState } from "react";
import moment from "moment";
import { downloadExcel } from "react-export-table-to-excel";
import { ClipLoader } from "react-spinners";
import { FiDownload } from "react-icons/fi";
import { GlobalState } from "@/Data/Context";
import ResponsivePanel from "@/components/ui/ResponsivePanel";
import useUserExportData from "@/hooks/useUserExportData";
import {
	BALANCE_MODES,
	DEFAULT_EXPORT_FILTERS,
	EXPORT_FIELDS,
	EXPORT_FORMATS,
	STATUS_OPTIONS,
} from "./constants";
import { balanceReady, buildExport, downloadCsv, filterUsers } from "./exportUtils";

const Chips = ({ options, value, onChange }) => (
	<div className="ex-chips">
		{options.map(o => (
			<button
				key={o.key}
				type="button"
				className={`ex-chip ${value === o.key ? "on" : ""}`}
				onClick={() => onChange(o.key)}>
				{o.label}
			</button>
		))}
	</div>
);

/** Export names, emails and phone numbers, optionally filtered by balance, date and status. */
const ExportUsersPanel = ({ privilege, onClose }) => {
	const { nairaSign } = useContext(GlobalState);
	const { users, loading, error, reload } = useUserExportData(privilege);

	const [filters, setFilters] = useState(DEFAULT_EXPORT_FILTERS);
	const [fields, setFields] = useState(
		EXPORT_FIELDS.filter(f => f.core).map(f => f.key)
	);
	const [format, setFormat] = useState("xlsx");

	const set = patch => setFilters(f => ({ ...f, ...patch }));
	const toggleField = key =>
		setFields(list =>
			list.includes(key) ? list.filter(k => k !== key) : [...list, key]
		);

	const ready = balanceReady(filters);
	const matched = useMemo(() => filterUsers(users, filters), [users, filters]);
	const dirty = JSON.stringify(filters) !== JSON.stringify(DEFAULT_EXPORT_FILTERS);
	const canExport = !loading && ready && matched.length > 0 && fields.length > 0;

	const doExport = () => {
		if (!canExport) return;
		const data = buildExport(matched, fields);
		const fileName = `${process.env.REACT_APP_NAME} User Data ${moment().format(
			"DDMMYYYYHHmmA"
		)}`;
		if (format === "csv") downloadCsv(fileName, data);
		else
			downloadExcel({
				fileName,
				sheet: "User Data",
				tablePayload: { header: data.header, body: data.body },
			});
	};

	let summary = null;
	if (loading) summary = <div className="ex-count">Loading users…</div>;
	else if (error)
		summary = (
			<div className="ex-count err">
				Could not load users.{" "}
				<button type="button" className="btn btn-link p-0 align-baseline" onClick={reload}>
					Try again
				</button>
			</div>
		);
	else if (!ready)
		summary = <div className="ex-count warn">Enter the amount to filter by balance.</div>;
	else
		summary = (
			<div className={`ex-count ${matched.length ? "" : "warn"}`}>
				{matched.length.toLocaleString()} of {(users?.length || 0).toLocaleString()} {privilege}
				{users?.length === 1 ? "" : "s"} match
			</div>
		);

	return (
		<ResponsivePanel
			wide
			title="Export users"
			subtitle={`Choose who to include, then download. ${privilege} list only.`}
			onClose={onClose}
			footer={
				<>
					<button
						type="button"
						className="btn btn-outline-primary1 flex-shrink-0"
						disabled={!dirty}
						onClick={() => setFilters(DEFAULT_EXPORT_FILTERS)}>
						Reset
					</button>
					<button
						type="button"
						className="btn btn-primary1 flex-grow-1 d-flex align-items-center justify-content-center gap-2"
						disabled={!canExport}
						onClick={doExport}>
						{loading ? <ClipLoader color="white" size={16} /> : <FiDownload />}
						<span>Download {format === "csv" ? "CSV" : "Excel"}</span>
					</button>
				</>
			}>
			{summary}

			<label className="ex-label">Columns</label>
			<div className="ex-chips">
				{EXPORT_FIELDS.map(f => (
					<button
						key={f.key}
						type="button"
						className={`ex-chip ${fields.includes(f.key) ? "on" : ""}`}
						onClick={() => toggleField(f.key)}>
						{f.label}
					</button>
				))}
			</div>
			{fields.length === 0 && <p className="ex-hint text-danger">Pick at least one column.</p>}

			<label className="ex-label">Balance</label>
			<Chips
				options={BALANCE_MODES}
				value={filters.balanceMode}
				onChange={balanceMode => set({ balanceMode })}
			/>
			{filters.balanceMode !== "any" && (
				<div className="ex-row mt-2">
					<input
						type="number"
						inputMode="decimal"
						min="0"
						step="0.01"
						className="form-control"
						placeholder={`${nairaSign || "₦"} ${filters.balanceMode === "between" ? "From" : "Amount"}`}
						value={filters.amount}
						onChange={e => set({ amount: e.target.value })}
					/>
					{filters.balanceMode === "between" && (
						<input
							type="number"
							inputMode="decimal"
							min="0"
							step="0.01"
							className="form-control"
							placeholder={`${nairaSign || "₦"} To`}
							value={filters.amountTo}
							onChange={e => set({ amountTo: e.target.value })}
						/>
					)}
				</div>
			)}
			{["above", "below"].includes(filters.balanceMode) && (
				<p className="ex-hint">
					{filters.balanceMode === "above" ? "Greater than" : "Less than"} the amount; users with exactly that balance are not included.
				</p>
			)}

			<label className="ex-label">Registered between</label>
			<div className="ex-row">
				<input
					type="date"
					className="form-control"
					aria-label="From date"
					max={filters.to || undefined}
					value={filters.from}
					onChange={e => set({ from: e.target.value })}
				/>
				<input
					type="date"
					className="form-control"
					aria-label="To date"
					min={filters.from || undefined}
					value={filters.to}
					onChange={e => set({ to: e.target.value })}
				/>
			</div>

			<label className="ex-label">Account status</label>
			<Chips
				options={STATUS_OPTIONS}
				value={filters.status}
				onChange={status => set({ status })}
			/>

			<label className="ex-label">File format</label>
			<Chips options={EXPORT_FORMATS} value={format} onChange={setFormat} />
			{format === "csv" && (
				<p className="ex-hint">
					Opening a CSV directly in Excel can drop the leading 0 on phone numbers. Choose Excel if that matters, or import the CSV through Data → From Text/CSV.
				</p>
			)}
		</ResponsivePanel>
	);
};

export default ExportUsersPanel;

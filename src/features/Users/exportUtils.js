import moment from "moment";
import { EXPORT_FIELDS } from "./constants";

const kobo = n => Math.round(Number(n) * 100);

/** True once every input the chosen balance mode needs has been filled in. */
export const balanceReady = ({ balanceMode, amount, amountTo }) => {
	if (balanceMode === "any") return true;
	const has = v => v !== "" && v != null && !Number.isNaN(Number(v));
	if (balanceMode === "between") return has(amount) && has(amountTo);
	return has(amount);
};

const matchesBalance = (user, f) => {
	if (f.balanceMode === "any" || !balanceReady(f)) return true;
	const bal = kobo(user?.wallet?.available || 0);
	const a = kobo(f.amount);
	if (f.balanceMode === "exact") return bal === a;
	if (f.balanceMode === "above") return bal > a;
	if (f.balanceMode === "below") return bal < a;
	const b = kobo(f.amountTo);
	return bal >= Math.min(a, b) && bal <= Math.max(a, b);
};

/** Pure filter over the loaded user list. Dates are inclusive, in the admin's local time. */
export const filterUsers = (list, f) => {
	if (!list) return [];
	const from = f.from ? moment(f.from).startOf("day").valueOf() : null;
	const to = f.to ? moment(f.to).endOf("day").valueOf() : null;
	return list.filter(u => {
		if (!matchesBalance(u, f)) return false;
		if (from || to) {
			const t = new Date(u?.createdAt).getTime();
			if (Number.isNaN(t) || (from && t < from) || (to && t > to)) return false;
		}
		if (f.status === "active" && !u?.status) return false;
		if (f.status === "suspended" && u?.status) return false;
		return true;
	});
};

/** Rows for the file: one object per user, keys in the same order as `header`. */
export const buildExport = (users, fieldKeys) => {
	const fields = EXPORT_FIELDS.filter(x => fieldKeys.includes(x.key));
	const header = fields.map(x => x.label);
	const body = users.map(u =>
		fields.reduce((row, x) => {
			row[x.key] = x.date
				? moment(u?.createdAt).format("DD/MM/YYYY hh:mm A")
				: x.value(u);
			return row;
		}, {})
	);
	return { header, body, keys: fields.map(x => x.key) };
};

const csvCell = v => {
	const s = v == null ? "" : String(v);
	return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export const downloadCsv = (fileName, { header, body, keys }) => {
	const lines = [header, ...body.map(r => keys.map(k => r[k]))].map(r =>
		r.map(csvCell).join(",")
	);
	// BOM so Excel reads UTF-8 names correctly
	const blob = new Blob(["\uFEFF" + lines.join("\r\n")], {
		type: "text/csv;charset=utf-8;",
	});
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = `${fileName}.csv`;
	document.body.appendChild(a);
	a.click();
	a.remove();
	setTimeout(() => URL.revokeObjectURL(url), 1000);
};

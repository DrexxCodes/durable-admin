import React, { useState } from "react";
import Container from "@/components/ui/Container";
import usePlanGroups from "@/features/PlanGroups/usePlanGroups";

const blank = { code: "", planIds: [] };

export default function PlanGroups() {
	const { groups, plans, status, save, remove } = usePlanGroups();
	const [form, setForm] = useState(blank);

	const label = id => {
		const p = plans.find(x => x.planId === id);
		if (!p) return `${id} (deleted)`;
		const off = !p.available || p.enabler !== "enable" || p.category?.enabler !== "enable";
		return `${p.network} ${p.allowance}${p.size || ""} ${p.validity} · ${p.category?.categoryId} · ₦${p.price} · ID ${id}${off ? " (off)" : ""}`;
	};
	const network = plans.find(p => p.planId === form.planIds[0])?.network;
	const choices = plans.filter(p => (!network || p.network === network) && !form.planIds.includes(p.planId));
	const setIds = planIds => setForm({ ...form, planIds });

	const submit = async e => {
		e.preventDefault();
		if (await save(form)) setForm(blank);
	};

	return (
		<Container className="py-5">
			<p>One code per bundle. The first plan that is on gets used.</p>
			<p role="status">{status}</p>
			<form onSubmit={submit} className="card p-3 mb-3">
				<input
					className="form-control mb-2"
					placeholder="MTN-1GB-MONTHLY"
					value={form.code}
					onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })}
					required
				/>
				<ol>
					{form.planIds.map(id => (
						<li key={id}>
							{label(id)}{" "}
							<button type="button" className="btn btn-sm btn-link" onClick={() => setIds(form.planIds.filter(x => x !== id))}>
								Remove
							</button>
						</li>
					))}
				</ol>
				<select className="form-control mb-2" value="" onChange={e => setIds([...form.planIds, e.target.value])}>
					<option value="">Add a plan (in priority order)</option>
					{choices.map(p => (
						<option key={p._id} value={p.planId}>{label(p.planId)}</option>
					))}
				</select>
				<button className="btn btn-primary" disabled={!form.planIds.length}>Save</button>
			</form>
			{groups.map(g => (
				<div key={g.code} className="card p-3 mb-2">
					<strong>{g.code}</strong>
					<ol>{g.planIds.map(id => <li key={id}>{label(id)}</li>)}</ol>
					<div>
						<button type="button" className="btn btn-sm btn-link" onClick={() => setForm({ code: g.code, planIds: g.planIds })}>Edit</button>
						<button type="button" className="btn btn-sm btn-link text-danger" onClick={() => window.confirm(`Delete ${g.code}?`) && remove(g.code)}>Delete</button>
					</div>
				</div>
			))}
		</Container>
	);
}

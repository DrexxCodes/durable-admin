import React, { useCallback, useContext, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import Container from "@/components/ui/Container";
import { ModalComponents } from "@/features";
import { GlobalState } from "@/Data/Context";
import { Buttons } from "@/Utils";
import { useNavigate } from "@/lib/router";
import GsubzBalance from "@/features/Gsubz/GsubzBalance";

const API = "/api/v1/socials/admin";
const EMPTY = {
	providerPlanId: "",
	providerName: "",
	providerPrice: "",
	name: "",
	platform: "Instagram",
	description: "",
	price: "",
	apiPrice: "",
	priceUnit: 1000,
	minQuantity: 100,
	maxQuantity: 10000,
	enabler: "enable",
};
const PLATFORMS = ["Instagram", "Facebook", "TikTok", "YouTube", "X (Twitter)", "Telegram", "WhatsApp", "Other"];

const errorText = err => err?.response?.data?.error?.[0]?.msg || "Something went wrong, please try again";

const SocialMedia = () => {
	const { setStateName, auth, numberWithCommas } = useContext(GlobalState);
	const navigate = useNavigate();
	const [data, setData] = useState(null);
	const [error, setError] = useState("");
	const [editing, setEditing] = useState(null);
	const [switching, setSwitching] = useState(false);

	const load = useCallback(async () => {
		setError("");
		try {
			const res = await axios.get(API);
			setData(res.data.data);
		} catch (err) {
			setError(errorText(err));
		}
	}, []);

	useEffect(() => {
		setStateName("Social media services");
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	const privilege = auth?.user?.privilege;
	useEffect(() => {
		if (!privilege) return;
		if (privilege !== "superadmin") navigate(-1);
		else load();
	}, [privilege, navigate, load]);

	const toggleProduct = async () => {
		const enabled = !data.enabled;
		if (!enabled && !window.confirm("Stop selling social media services to all users?")) return;
		setSwitching(true);
		try {
			const res = await axios.put(`${API}/settings`, { enabled });
			setData(d => ({ ...d, enabled }));
			toast.success(res.data.msg);
		} catch (err) {
			toast.error(errorText(err));
		}
		setSwitching(false);
	};

	const remove = async service => {
		if (!window.confirm(`Remove "${service.name}"?`)) return;
		try {
			await axios.delete(`${API}/services/${service._id}`);
			toast.success("Service removed");
			load();
		} catch (err) {
			toast.error(errorText(err));
		}
	};

	const money = v => `₦${numberWithCommas(Number(v || 0).toFixed(2))}`;

	return (
		<div className="bg-white aboutScreen">
			<Container className="py-4 py-md-5">
				<div className="row g-3 mb-4">
					<div className="col-12 col-md-6">
						<GsubzBalance className="h-100" />
					</div>
					<div className="col-12 col-md-6">
						<div className="border rounded-3 p-4 h-100">
							<h5 className="Lexend">Social media product</h5>
							<p className="text-muted">
								{data?.enabled
									? "On: users can buy the services marked Live below."
									: "Off: users cannot see or buy any social media service."}
							</p>
							<Buttons
								title={data?.enabled ? "Turn off" : "Turn on"}
								css={`${data?.enabled ? "btn-outline-danger" : "btn-primary1"} px-4 py-2`}
								loading={switching}
								disabled={!data}
								onClick={toggleProduct}
							/>
						</div>
					</div>
				</div>

				<div className="d-flex justify-content-between align-items-center mb-3">
					<h4 className="Lexend mb-0">Services and prices</h4>
					<button type="button" className="btn btn-primary1 px-4" onClick={() => setEditing(EMPTY)} disabled={!data}>
						Add service
					</button>
				</div>

				{error && (
					<div className="alert alert-danger d-flex justify-content-between align-items-center">
						<span>{error}</span>
						<button type="button" className="btn btn-sm btn-outline-danger" onClick={load}>
							Retry
						</button>
					</div>
				)}
				{!data && !error && <p className="text-muted">Loading...</p>}
				{data && !data.services.length && (
					<p className="text-muted">No service yet. Add one from your GSUBZ social plans and set its price.</p>
				)}
				{!!data?.services.length && (
					<div className="table-responsive">
						<table className="table align-middle">
							<thead>
								<tr>
									<th>Service</th>
									<th>GSUBZ cost</th>
									<th>User price</th>
									<th>Reseller / API</th>
									<th>Quantity</th>
									<th>Status</th>
									<th />
								</tr>
							</thead>
							<tbody>
								{data.services.map(s => (
									<tr key={s._id}>
										<td>
											<div className="fw-bold">{s.name}</div>
											<small className="text-muted">
												{s.platform} · plan {s.providerPlanId}
											</small>
										</td>
										<td>{money(s.providerPrice)}</td>
										<td>
											{money(s.price)} <small className="text-muted">per {numberWithCommas(s.priceUnit)}</small>
										</td>
										<td>{s.apiPrice ? money(s.apiPrice) : "—"}</td>
										<td>
											{numberWithCommas(s.minQuantity)}–{numberWithCommas(s.maxQuantity)}
										</td>
										<td>
											<span className={`badge ${s.enabler === "enable" ? "bg-success" : "bg-secondary"}`}>
												{s.enabler === "enable" ? "Live" : "Hidden"}
											</span>
										</td>
										<td className="text-nowrap">
											<button type="button" className="btn btn-sm btn-success2 me-2" onClick={() => setEditing(s)}>
												Edit
											</button>
											<button type="button" className="btn btn-sm btn-outline-danger" onClick={() => remove(s)}>
												Remove
											</button>
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				)}
			</Container>
			{editing && (
				<ServiceForm
					service={editing}
					onClose={() => setEditing(null)}
					onSaved={() => {
						setEditing(null);
						load();
					}}
				/>
			)}
		</div>
	);
};

export default SocialMedia;

const ServiceForm = ({ service, onClose, onSaved }) => {
	const [form, setForm] = useState({ ...EMPTY, ...service, apiPrice: service.apiPrice || "" });
	const [plans, setPlans] = useState(null);
	const [plansError, setPlansError] = useState("");
	const [saving, setSaving] = useState(false);
	const [filter, setFilter] = useState("");
	const [search, setSearch] = useState("");

	useEffect(() => {
		let active = true;
		axios
			.get(`${API}/provider-plans`)
			.then(res => active && setPlans(res.data.data))
			.catch(err => active && setPlansError(errorText(err)));
		return () => {
			active = false;
		};
	}, []);

	const set = key => e => setForm(f => ({ ...f, [key]: e.target.value }));

	const pickPlan = e => {
		const plan = plans.find(p => p.planId === e.target.value);
		setForm(f => ({
			...f,
			providerPlanId: e.target.value,
			providerName: plan?.name || "",
			providerPrice: plan?.price ?? "",
			// keep a name the admin typed; one copied from the previous plan is replaced
			name: f.name && f.name !== f.providerName ? f.name : plan?.name || "",
			platform: plan?.platform || f.platform,
			minQuantity: plan?.minQuantity ?? f.minQuantity,
			maxQuantity: plan?.maxQuantity ?? f.maxQuantity,
			description: plan ? plan.description : f.description,
		}));
	};

	const categories = [...new Set((plans || []).map(p => p.platform))].sort();
	const words = search.toLowerCase().split(/\s+/).filter(Boolean);
	const shown = (plans || []).filter(
		p =>
			(!filter || p.platform === filter) &&
			words.every(w => `${p.name} ${p.planId}`.toLowerCase().includes(w))
	);
	// the chosen plan stays listed while filtering
	const chosen = plans?.find(p => p.planId === form.providerPlanId);
	const options = chosen && !shown.includes(chosen) ? [chosen, ...shown] : shown;

	const submit = async e => {
		e.preventDefault();
		setSaving(true);
		try {
			const res = service._id
				? await axios.put(`${API}/services/${service._id}`, form)
				: await axios.post(`${API}/services`, form);
			toast.success(res.data.msg);
			onSaved();
		} catch (err) {
			toast.error(errorText(err));
			setSaving(false);
		}
	};

	const field = (key, label, props = {}) => (
		<div className={props.col || "col-6"}>
			<label htmlFor={`social-${key}`} className="form-label">
				{label}
			</label>
			<input id={`social-${key}`} className="form-control" value={form[key]} onChange={set(key)} {...props.input} />
		</div>
	);
	const number = { type: "number", min: 0, step: "any" };

	return (
		<ModalComponents title={service._id ? "Edit service" : "Add service"} isOpen toggle={onClose}>
			<form onSubmit={submit} className="row g-3">
				<div className="col-12">
					<label htmlFor="social-plan" className="form-label">
						GSUBZ plan
					</label>
					{plans && (
						<div className="row g-2 mb-2">
							<div className="col-5">
								<select className="form-select" aria-label="Filter plans by platform" value={filter} onChange={e => setFilter(e.target.value)}>
									<option value="">All platforms</option>
									{categories.map(c => (
										<option key={c}>{c}</option>
									))}
								</select>
							</div>
							<div className="col-7">
								<input type="search" className="form-control" aria-label="Search plans" placeholder="Search plans" value={search} onChange={e => setSearch(e.target.value)} />
							</div>
							<small className="text-muted">{shown.length} plans</small>
						</div>
					)}
					{plans ? (
						<select id="social-plan" className="form-select" value={form.providerPlanId} onChange={pickPlan} required>
							<option value="">Choose a plan</option>
							{form.providerPlanId && !plans.some(p => p.planId === form.providerPlanId) && (
								<option value={form.providerPlanId}>{form.providerName || form.providerPlanId}</option>
							)}
							{options.map(p => (
								<option key={p.planId} value={p.planId}>
									{p.name} (cost {p.price})
								</option>
							))}
						</select>
					) : plansError ? (
						<>
							<input id="social-plan" className="form-control" value={form.providerPlanId} onChange={set("providerPlanId")} placeholder="Plan value" required />
							<small className="text-danger">{plansError}. Type the plan value instead.</small>
						</>
					) : (
						<p className="text-muted mb-0">Loading GSUBZ plans...</p>
					)}
				</div>
				{field("name", "Name shown to users", { col: "col-12", input: { required: true } })}
				<div className="col-6">
					<label htmlFor="social-platform" className="form-label">
						Platform
					</label>
					<select id="social-platform" className="form-select" value={form.platform} onChange={set("platform")}>
						{[...new Set([...PLATFORMS, form.platform])].map(p => (
							<option key={p}>{p}</option>
						))}
					</select>
				</div>
				{field("priceUnit", "Prices are per (quantity)", { input: { ...number, min: 1, step: 1 } })}
				{field("providerPrice", "GSUBZ cost per unit above", { input: number })}
				{field("price", "User price", { input: { ...number, required: true } })}
				{field("apiPrice", "Reseller / API price (optional)", { input: number })}
				{field("minQuantity", "Minimum quantity", { input: { ...number, min: 1, step: 1 } })}
				{field("maxQuantity", "Maximum quantity", { input: { ...number, min: 1, step: 1 } })}
				<div className="col-6">
					<label htmlFor="social-enabler" className="form-label">
						Status
					</label>
					<select id="social-enabler" className="form-select" value={form.enabler} onChange={set("enabler")}>
						<option value="enable">Live</option>
						<option value="disable">Hidden</option>
					</select>
				</div>
				<div className="col-12">
					<label htmlFor="social-description" className="form-label">
						Note to users (optional)
					</label>
					<textarea id="social-description" className="form-control" rows={5} maxLength={1000} value={form.description} onChange={set("description")} />
				</div>
				<div className="col-12">
					<small className="text-muted">
						Before going live, place one small order and compare the amount GSUBZ charged with the cost here. If
						GSUBZ ever charges more than the customer paid, the service is hidden automatically.
					</small>
				</div>
				<div className="col-12">
					<Buttons type="submit" title="Save" css="btn-primary1 py-3 px-5 mx-auto" loading={saving} />
				</div>
			</form>
		</ModalComponents>
	);
};

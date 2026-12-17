import React, { useContext, useMemo } from "react";
import { useNavigate } from "@/lib/router";
import { GlobalState } from "@/Data/Context";
import ResponsivePanel from "@/components/ui/ResponsivePanel";
import { getManageActions } from "./constants";

const avatar = "/assets/avatar3.png";
const SECTIONS = ["View", "Engage", "Money", "Account"];

/**
 * Manage-user actions as a bottom sheet (mobile) / right drawer (large screens).
 * Dialog actions are handed to `onAction(key)`; route actions are handled here.
 */
const ManageUserPanel = ({ user, onClose, onAction }) => {
	const { nairaSign, numberWithCommas } = useContext(GlobalState);
	const navigate = useNavigate();

	const actions = useMemo(
		() =>
			getManageActions(process.env.REACT_APP_NAME)
				.filter(a => !(user?.isAdmin && a.key === "switch"))
				.filter(a => user?.isAdmin || a.type !== "link2")
				.filter(
					a =>
						!["cgwallet", "cgwalletdebit"].includes(a.key) ||
						["reseller", "standalone"].includes(user?.privilege)
				),
		[user?.isAdmin, user?.privilege]
	);

	const run = a => {
		if (a.type === "button") return onAction(a.key);
		if (a.type === "link2") return navigate(a.link, { state: user });
		navigate(`${a.link}/${user?._id}?name=${user?.firstName}_${user?.lastName}`, {
			state: user,
		});
	};

	const balance = Number(user?.wallet?.available) || 0;

	return (
		<ResponsivePanel
			title={`Manage ${user?.isAdmin ? "admin" : "user"}`}
			onClose={onClose}>
			<div className="mu-card">
				<img src={user?.avatar?.url || avatar} alt="" />
				<div className="mu-card-info">
					<div className="mu-name">
						{user?.firstName} {user?.lastName}
					</div>
					<div className="mu-meta">{user?.telephone}</div>
					<div className="mu-meta">
						{nairaSign}
						{numberWithCommas(balance.toFixed(2))}
					</div>
				</div>
				<span className={`mu-badge ${user?.status ? "on" : "off"}`}>
					{user?.status ? "Active" : "Disabled"}
				</span>
			</div>

			{SECTIONS.map(section => {
				const items = actions.filter(a => a.section === section);
				if (!items.length) return null;
				return (
					<React.Fragment key={section}>
						<div className="mu-section">{section}</div>
						<div className="mu-grid">
							{items.map(a => {
								const Icon = a.icon;
								return (
									<button
										key={a.key}
										type="button"
										onClick={() => run(a)}
										className={`mu-action ${a.danger ? "danger" : ""}`}>
										<Icon />
										<span>
											{a.key === "disable"
												? `${user?.status ? "Disable" : "Activate"} user`
												: a.name}
										</span>
									</button>
								);
							})}
						</div>
					</React.Fragment>
				);
			})}
		</ResponsivePanel>
	);
};

export default ManageUserPanel;

import {
	FiUser,
	FiCreditCard,
	FiList,
	FiBell,
	FiGift,
	FiUserX,
	FiPlusCircle,
	FiMinusCircle,
	FiRepeat,
	FiTrash2,
	FiClock,
	FiActivity,
} from "react-icons/fi";

// Manage-user panel -------------------------------------------------------
// type: "link" (route + /:id), "link2" (plain route, user passed as state), "button" (opens a dialog)
export const getManageActions = appName => {
	const actions = [
		{ key: "profile", name: "Profile", type: "link", link: "/users/profile", icon: FiUser, section: "View" },
		{ key: "wallet", name: "Wallet history", type: "link", link: "/users/wallet", icon: FiCreditCard, section: "View" },
		{ key: "purchase", name: "Purchase history", type: "link", link: "/users/purchase", icon: FiList, section: "View" },
		{ key: "notification", name: "Notification", type: "button", icon: FiBell, section: "Engage" },
		{ key: "bonus", name: "Give bonus", type: "button", icon: FiGift, section: "Engage" },
		{ key: "credit", name: "Credit user", type: "button", icon: FiPlusCircle, section: "Money" },
		{ key: "debit", name: "Debit user", type: "button", icon: FiMinusCircle, section: "Money" },
		{ key: "cgwallet", name: "Credit CG wallet", type: "button", icon: FiPlusCircle, section: "Money" },
		{ key: "cgwalletdebit", name: "Debit CG wallet", type: "button", icon: FiMinusCircle, section: "Money" },
		{ key: "disable", name: "Disable user", type: "button", icon: FiUserX, section: "Account" },
		{ key: "switch", name: "Switch privilege", type: "button", icon: FiRepeat, section: "Account" },
		{ key: "delete", name: "Delete user", type: "button", icon: FiTrash2, section: "Account", danger: true },
	];
	if (["Teetop Digital"].includes(appName))
		actions.splice(
			3,
			0,
			{ key: "walletAdmin", name: "Wallet activity history", type: "link2", link: "/users/wallet/admin", icon: FiClock, section: "View" },
			{ key: "purchaseAdmin", name: "Transaction activity history", type: "link2", link: "/users/purchase/admin", icon: FiActivity, section: "View" }
		);
	return actions;
};

// Export panel ------------------------------------------------------------
// `value` reads the cell for one user; keys double as the Excel / CSV column order.
export const EXPORT_FIELDS = [
	{ key: "name", label: "Name", core: true, value: u => [u?.firstName, u?.lastName].filter(Boolean).join(" ") },
	{ key: "email", label: "Email", core: true, value: u => u?.email || "" },
	{ key: "telephone", label: "Phone number", core: true, value: u => u?.telephone || "" },
	{ key: "wallet_id", label: "Wallet ID", value: u => u?.wallet?.wallet_id || "" },
	{ key: "balance", label: "Balance", value: u => Number(u?.wallet?.available) || 0 },
	{ key: "createdAt", label: "Registered on", date: true },
];

export const BALANCE_MODES = [
	{ key: "any", label: "Any" },
	{ key: "exact", label: "Exactly" },
	{ key: "above", label: "Above" },
	{ key: "below", label: "Below" },
	{ key: "between", label: "Between" },
];

export const STATUS_OPTIONS = [
	{ key: "all", label: "All" },
	{ key: "active", label: "Active" },
	{ key: "suspended", label: "Suspended" },
];

export const EXPORT_FORMATS = [
	{ key: "xlsx", label: "Excel (.xlsx)" },
	{ key: "csv", label: "CSV" },
];

export const DEFAULT_EXPORT_FILTERS = {
	balanceMode: "any",
	amount: "",
	amountTo: "",
	from: "",
	to: "",
	status: "all",
};

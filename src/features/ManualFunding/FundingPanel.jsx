import ResponsivePanel from "@/components/ui/ResponsivePanel";
import { TransactionPinBox } from "@/features/Products/AutoBuy";
import WalletForm from "./WalletForm";
import ConfirmStep from "./ConfirmStep";
import { useManualFunding } from "./useManualFunding";
import { formatNaira } from "./utils";
import "./manual-funding.css";

function Panel({ back: onClose, onSuccess, user, debit, amount: userWallet }) {
	const f = useManualFunding({ user, debit, onClose, onSuccess });
	const verb = debit ? "Debit" : "Fund";
	const balance = userWallet?.available;

	const footer =
		f.step === "form" ? (
			<button type="submit" form="manual-funding" className="btn btn-primary1 mf-action" disabled={!f.valid}>
				Review
			</button>
		) : f.step === "confirm" ? (
			<button type="button" className="btn btn-primary1 mf-action" disabled={!f.agreed || f.loading} onClick={f.confirm}>
				{f.loading ? "Sending…" : `${verb} ${formatNaira(f.state.amount)}`}
			</button>
		) : null;

	return (
		<ResponsivePanel
			title={debit ? "Debit user wallet" : "Top up wallet"}
			onClose={f.close}
			onBack={f.step === "form" || f.loading ? undefined : f.back}
			footer={footer}>
			{f.step === "form" && (
				<form id="manual-funding" onSubmit={f.review}>
					{balance != null && <p className="mf-balance">Current balance: {formatNaira(balance)}</p>}
					<WalletForm state={f.state} textChange={f.textChange} user={user} />
				</form>
			)}
			{f.step === "confirm" && (
				<ConfirmStep state={f.state} debit={debit} balance={balance} agreed={f.agreed} onAgree={f.setAgreed} />
			)}
			{f.step === "pin" && (
				<TransactionPinBox
					state={f.state}
					setState={f.setState}
					handleSubmit={f.send}
					loading={f.loading}
					title={`${verb} ${formatNaira(f.state.amount)}`}
				/>
			)}
		</ResponsivePanel>
	);
}

/** Mounted only while open, so every visit starts with an empty, unacknowledged form. */
export default function FundingPanel({ isOpen, ...props }) {
	return isOpen ? <Panel {...props} /> : null;
}

import { useContext, useEffect, useRef, useState } from "react";
import { GlobalState } from "@/Data/Context";

/** Steps: form -> confirm -> pin (only if the admin has a wallet PIN). */
export function useManualFunding({ user, debit, onClose, onSuccess }) {
	const { manageWallet, manualDirectDebit, wallet } = useContext(GlobalState);
	const [state, setState] = useState({ type: "wallet", user: user || "", amount: "", pin: "", remark: "" });
	const [step, setStep] = useState("form");
	const [agreed, setAgreed] = useState(false);
	const [loading, setLoading] = useState(false);
	const [submitted, setSubmitted] = useState(false);
	const busy = useRef(false);
	const needsPin = !!wallet?.balance?.wallet_pin;
	const valid = !!state.type && !!String(state.user).trim() && Number(state.amount) > 0;

	const textChange = name => ({ target: { value } }) => setState(s => ({ ...s, [name]: value }));

	const send = async () => {
		if (busy.current || !agreed || !valid) return;
		busy.current = true;
		setLoading(true);
		if (debit) await manualDirectDebit(state);
		else await manageWallet("wallet", state, "add");
		busy.current = false;
		setLoading(false);
		setSubmitted(true);
		setState(s => ({ ...s, pin: "" }));
	};

	const review = e => {
		e.preventDefault();
		if (!valid) return;
		setAgreed(false);
		setStep("confirm");
	};
	const confirm = () => (needsPin ? setStep("pin") : send());
	const back = () => {
		setState(s => ({ ...s, pin: "" }));
		setStep(step === "pin" ? "confirm" : "form");
	};
	const close = () => !busy.current && onClose();

	useEffect(() => {
		if (step === "pin" && state.pin.length === 4) send();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [state.pin]);

	const succeeded = debit ? wallet?.isManualDebit : wallet?.isAdded;
	useEffect(() => {
		if (!submitted) return;
		setSubmitted(false);
		if (succeeded) {
			onSuccess?.();
			onClose();
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [submitted]);

	return { state, setState, textChange, step, agreed, setAgreed, loading, valid, needsPin, review, confirm, send, back, close };
}

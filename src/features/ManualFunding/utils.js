const naira = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", minimumFractionDigits: 2 });

export const formatNaira = value => naira.format(Number(value) || 0);

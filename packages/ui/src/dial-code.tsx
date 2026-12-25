import { getCountries, getCountryCallingCode } from "libphonenumber-js/min";
import { useState } from "react";
import { Select } from "./index";

const codes = Array.from(new Set(getCountries().map((country) => getCountryCallingCode(country))))
	.sort((left, right) => Number(left) - Number(right))
	.map((value) => ({ value, label: "+" + value }));

export default function DialCode({ disabled }: { disabled?: boolean }) {
	const [code, setCode] = useState("44");

	return (
		<Select
			aria-label="Country code"
			className="dial-code"
			disabled={disabled}
			options={codes}
			value={code}
			onChange={setCode}
			size="compact"
		/>
	);
}

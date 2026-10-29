export function getPasswordRules(password = "") {
  const val = typeof password === "string" ? password : "";
  return [
    {
      id: "length",
      label: "At least 8 characters",
      met: val.length >= 8 && val.length <= 128,
    },
    {
      id: "letter",
      label: "At least one letter",
      met: /[a-zA-Z]/.test(val),
    },
    {
      id: "number",
      label: "At least one number",
      met: /[0-9]/.test(val),
    },
  ];
}

export function isPasswordValid(password = "") {
  const rules = getPasswordRules(password);
  return rules.every((rule) => rule.met);
}


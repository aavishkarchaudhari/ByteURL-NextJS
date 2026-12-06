export function getPasswordRules(password = "") {
  const val = typeof password === "string" ? password : "";
  return [
    {
      id: "length",
      label: "At least 10 characters",
      met: val.length >= 10,
    },
    {
      id: "maxLength",
      label: "128 characters or fewer",
      met: val.length > 0 && val.length <= 128,
    },
  ];
}

export function isPasswordValid(password = "") {
  const rules = getPasswordRules(password);
  return rules.every((rule) => rule.met);
}

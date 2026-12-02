
export const isNonEmptyString = (value: string): boolean => {
  return typeof value === "string" && value.trim() !== "";
};

export const isValidEmail = (value: string): boolean => {
  return typeof value === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
};

export const isPositiveInteger = (value: number): boolean => {
  return Number.isInteger(value) && value >= 1 && value <= 2147483647;
};

export const isValidDate = (value: string): boolean => {
  return typeof value === "string" && !Number.isNaN(Date.parse(value));
};

export const isValidPrice = (value: number): boolean => {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 99999999.99;
};

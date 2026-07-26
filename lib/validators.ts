/**
 * Input validatsiya funksiyalari
 * Validates: Requirements 1.1, 1.7
 */

export interface ValidationResult {
  valid: boolean;
  errors: { field: string; message: string }[];
}

/**
 * RFC 5322 email format uchun regex
 * Bu regex asosiy RFC 5322 formatiga mos keladi:
 * - Local part: harflar, raqamlar, maxsus belgilar (.!#$%&'*+/=?^_`{|}~-)
 * - Domain: harflar, raqamlar, tire bilan ajratilgan qismlar
 * - TLD: kamida 2 ta harf
 */
const EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/;

const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_LENGTH = 128;

/**
 * RFC 5322 email format tekshirish
 */
export function validateEmail(email: string): ValidationResult {
  const errors: { field: string; message: string }[] = [];

  if (!email || !EMAIL_REGEX.test(email)) {
    errors.push({
      field: "email",
      message: "Email formati noto'g'ri",
    });
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Password validatsiya: 8-128 belgi
 */
export function validatePassword(password: string): ValidationResult {
  const errors: { field: string; message: string }[] = [];

  if (!password || password.length < PASSWORD_MIN_LENGTH) {
    errors.push({
      field: "password",
      message: "Parol kamida 8 ta belgidan iborat bo'lishi kerak",
    });
  } else if (password.length > PASSWORD_MAX_LENGTH) {
    errors.push({
      field: "password",
      message: "Parol 128 ta belgidan oshmasligi kerak",
    });
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * To'liq registration validatsiya (email + password)
 */
export function validateRegistration(
  email: string,
  password: string
): ValidationResult {
  const emailResult = validateEmail(email);
  const passwordResult = validatePassword(password);

  const errors = [...emailResult.errors, ...passwordResult.errors];

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Login validatsiya (email format + password presence)
 */
export function validateLogin(
  email: string,
  password: string
): ValidationResult {
  const errors: { field: string; message: string }[] = [];

  if (!email || !EMAIL_REGEX.test(email)) {
    errors.push({
      field: "email",
      message: "Email formati noto'g'ri",
    });
  }

  if (!password || password.length === 0) {
    errors.push({
      field: "password",
      message: "Parol kiritilishi shart",
    });
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

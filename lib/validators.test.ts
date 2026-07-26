import { describe, it, expect } from "vitest";
import {
  validateEmail,
  validatePassword,
  validateRegistration,
  validateLogin,
} from "./validators";

describe("validateEmail", () => {
  it("to'g'ri email formatlarini qabul qiladi", () => {
    const validEmails = [
      "test@example.com",
      "user.name@domain.org",
      "user+tag@sub.domain.co",
      "firstname.lastname@company.co.uk",
    ];

    for (const email of validEmails) {
      const result = validateEmail(email);
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    }
  });

  it("noto'g'ri email formatlarini rad etadi", () => {
    const invalidEmails = [
      "",
      "plaintext",
      "@domain.com",
      "user@",
      "user@.com",
      "user@domain",
      "user space@domain.com",
      "user@@domain.com",
    ];

    for (const email of invalidEmails) {
      const result = validateEmail(email);
      expect(result.valid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].field).toBe("email");
      expect(result.errors[0].message).toBe("Email formati noto'g'ri");
    }
  });
});

describe("validatePassword", () => {
  it("8-128 belgilik parollarni qabul qiladi", () => {
    const result8 = validatePassword("12345678");
    expect(result8.valid).toBe(true);
    expect(result8.errors).toHaveLength(0);

    const result128 = validatePassword("a".repeat(128));
    expect(result128.valid).toBe(true);
    expect(result128.errors).toHaveLength(0);
  });

  it("8 belgidan kam parolni rad etadi", () => {
    const result = validatePassword("1234567");
    expect(result.valid).toBe(false);
    expect(result.errors[0].field).toBe("password");
    expect(result.errors[0].message).toBe(
      "Parol kamida 8 ta belgidan iborat bo'lishi kerak"
    );
  });

  it("128 belgidan ortiq parolni rad etadi", () => {
    const result = validatePassword("a".repeat(129));
    expect(result.valid).toBe(false);
    expect(result.errors[0].field).toBe("password");
    expect(result.errors[0].message).toBe(
      "Parol 128 ta belgidan oshmasligi kerak"
    );
  });

  it("bo'sh parolni rad etadi", () => {
    const result = validatePassword("");
    expect(result.valid).toBe(false);
    expect(result.errors[0].field).toBe("password");
    expect(result.errors[0].message).toBe(
      "Parol kamida 8 ta belgidan iborat bo'lishi kerak"
    );
  });
});

describe("validateRegistration", () => {
  it("to'g'ri email va password bilan valid qaytaradi", () => {
    const result = validateRegistration("user@example.com", "securepass123");
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it("ikkala maydon noto'g'ri bo'lsa ikkita xato qaytaradi", () => {
    const result = validateRegistration("invalid-email", "short");
    expect(result.valid).toBe(false);
    expect(result.errors).toHaveLength(2);
    expect(result.errors[0].field).toBe("email");
    expect(result.errors[1].field).toBe("password");
  });

  it("faqat email noto'g'ri bo'lsa bitta xato qaytaradi", () => {
    const result = validateRegistration("bad", "validpassword123");
    expect(result.valid).toBe(false);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0].field).toBe("email");
  });

  it("faqat password noto'g'ri bo'lsa bitta xato qaytaradi", () => {
    const result = validateRegistration("user@example.com", "short");
    expect(result.valid).toBe(false);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0].field).toBe("password");
  });
});

describe("validateLogin", () => {
  it("to'g'ri email va password bilan valid qaytaradi", () => {
    const result = validateLogin("user@example.com", "anypassword");
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it("noto'g'ri email formatini rad etadi", () => {
    const result = validateLogin("invalid", "password123");
    expect(result.valid).toBe(false);
    expect(result.errors[0].field).toBe("email");
  });

  it("bo'sh passwordni rad etadi", () => {
    const result = validateLogin("user@example.com", "");
    expect(result.valid).toBe(false);
    expect(result.errors[0].field).toBe("password");
    expect(result.errors[0].message).toBe("Parol kiritilishi shart");
  });
});

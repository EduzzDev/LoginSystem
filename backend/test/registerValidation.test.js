import assert from "node:assert/strict";
import test from "node:test";
import { validateRegistrationEmail } from "./registerValidation.js";

test("email is required to register", () => {
  assert.equal(validateRegistrationEmail(""), "Email required");
});

test("a well-formed email passes registration validation", () => {
  assert.equal(validateRegistrationEmail("aluna@example.com"), null);
});

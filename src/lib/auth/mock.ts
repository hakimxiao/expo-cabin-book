export class AuthError extends Error {}

export type Provider = "google" | "apple";

const delay = () => new Promise((resolve) => setTimeout(resolve, 800));

export async function signUp({
  email,
}: {
  name: string;
  email: string;
  pasword: string;
}) {
  await delay();
  if (email.trim().toLocaleLowerCase() === "taken@example.org")
    throw new AuthError("That email is already in use.");
}

export async function verifyEmail({ code }: { email: string; code: string }) {
  await delay();
  if (code !== "424242")
    throw new AuthError(
      "That code isn't right. Check your email and try again.",
    );
}

export async function resendCode(_: { email: string }) {
  await delay();
}

export async function signIn({
  password,
}: {
  email: string;
  password: string;
}) {
  await delay();
  if (password === "wrong-password")
    throw new AuthError("Email or password is incorrect.");
}

export async function signInWithProvider(_: Provider) {
  await delay();
}

export function authErrorMessage(error: unknown) {
  return error instanceof AuthError
    ? error.message
    : "Something went wrong. Please try again.";
}

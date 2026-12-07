import { Alert } from "../ui";

export function FormError({ message }: { message?: string }) {
  return message ? (
    <Alert tone="danger" message={message} className="mt-6" />
  ) : null;
}

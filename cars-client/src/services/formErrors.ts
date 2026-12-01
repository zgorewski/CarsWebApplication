/** "Password" → "password": klucze błędów z ValidationProblemDetails na nazwy pól formularza. */
export function mapServerErrors(errors: Record<string, string[]>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(errors).map(([key, messages]) => [key ? key.charAt(0).toLowerCase() + key.slice(1) : 'form', messages.join(' ')]),
  );
}

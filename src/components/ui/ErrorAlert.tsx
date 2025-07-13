interface ErrorAlertProps {
  readonly error: string;
  readonly title?: string;
}

export function ErrorAlert({ error, title = "Error:" }: ErrorAlertProps) {
  return (
    <div
      className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative animate-fade-in"
      role="alert"
    >
      <strong className="font-bold">{title}</strong>
      <span className="block sm:inline ml-2">
        {error || "An unexpected error occurred."}
      </span>
    </div>
  );
}

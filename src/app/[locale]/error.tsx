"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";

// Deliberately free of next-intl/store dependencies: this boundary has to keep
// working even when the providers above it are the thing that failed.
const COPY = {
  ar: {
    title: "حدث خطأ غير متوقع",
    description: "تعذر عرض هذا الجزء من الصفحة. يمكنك المحاولة مرة أخرى.",
    retry: "إعادة المحاولة",
  },
  en: {
    title: "Something went wrong",
    description: "This part of the page could not be displayed. You can try again.",
    retry: "Try again",
  },
} as const;

export default function Error({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  const params = useParams();
  const locale = params?.locale === "en" ? "en" : "ar";
  const copy = COPY[locale];

  useEffect(() => {
    console.error("Route error boundary caught:", error);
  }, [error]);

  return (
    <div
      dir={locale === "ar" ? "rtl" : "ltr"}
      className="flex min-h-[60vh] w-full flex-col items-center justify-center gap-4 px-4 text-center"
    >
      <h2 className="text-2xl font-bold tracking-tight">{copy.title}</h2>
      <p className="max-w-md text-muted-foreground">{copy.description}</p>
      <button
        type="button"
        onClick={() => unstable_retry()}
        className="rounded-md bg-primary px-6 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
      >
        {copy.retry}
      </button>
      {error.digest && (
        <p className="text-xs text-muted-foreground">ERROR {error.digest}</p>
      )}
    </div>
  );
}

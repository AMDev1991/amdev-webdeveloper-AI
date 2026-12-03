import type { ReactNode } from "react";

export default function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: { locale: string };
}) {
  const lang = params.locale === "en" ? "en" : "es";

  return <div lang={lang}>{children}</div>;
}

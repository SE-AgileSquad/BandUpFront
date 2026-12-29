"use client";

import { ThemeProvider } from "next-themes";
import AppError from "./error";
import "./globals.css";

export default function GlobalError(props: React.ComponentProps<typeof AppError>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system">
          <main><AppError {...props} /></main>
        </ThemeProvider>
      </body>
    </html>
  );
}

"use client";

import { useTranslate } from "@/i18n/language";

import { useState, type ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { FieldInput } from "./form-field";

export function PasswordInput({
    className,
    ...props
}: Omit<ComponentProps<"input">, "type">) {
    const t = useTranslate();
    const [visible, setVisible] = useState(false);

    return (
        <div className="relative">
            <FieldInput dir="ltr"
                type={visible ? "text" : "password"}
                autoComplete="new-password"
                className={cn("pr-16 rtl:pr-4 rtl:pl-24", className)}
                {...props}
            />
            <button
                type="button"
                aria-label={t(visible ? "Hide password" : "Show password")}
                aria-pressed={visible}
                onClick={() => setVisible((value) => !value)}
                className="absolute top-1/2 end-4 -translate-y-1/2 rounded-sm text-[13px] font-semibold text-primary outline-none focus-visible:ring-2 focus-visible:ring-primary/25"
            >
                <span aria-hidden>{visible ? t("Hide") : t("Show")}</span>
            </button>
        </div>
    );
}
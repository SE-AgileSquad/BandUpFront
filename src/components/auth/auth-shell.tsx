import { Logo } from "@/components/layout/logo";
import { LanguageToggle } from "@/i18n/language";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { WelcomePanel, type PanelMascot } from "./welcome-panel";

type AuthShellProps = {
    headline?: string;
    description?: string;
    mascot?: PanelMascot;
    children: React.ReactNode;
};

export function AuthShell({
    headline,
    description,
    mascot,
    children,
}: AuthShellProps) {

    return (
        <div className="flex min-h-screen flex-col lg:h-dvh lg:min-h-0 lg:overflow-hidden lg:flex-row">
            <WelcomePanel headline={headline} description={description} mascot={mascot} />
            <div className="relative flex min-h-0 flex-1 flex-col lg:h-dvh lg:items-center lg:overflow-y-auto lg:px-6">
                <header className="fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-2 bg-background/95 px-4 pt-[calc(12px+env(safe-area-inset-top))] pb-3 backdrop-blur lg:hidden">
                    <Logo className="shrink-0" />
                    <div className="flex items-center gap-2"><LanguageToggle /><ThemeToggle /></div>
                </header>
                <div className="fixed top-6 end-6 z-30 hidden gap-2 lg:flex">
                    <LanguageToggle />
                <ThemeToggle />
                </div>
                <div className="mx-auto my-auto flex w-full flex-col gap-[14px] px-6 pt-[calc(72px+env(safe-area-inset-top))] pb-[22px] md:max-w-md lg:my-auto lg:w-[420px] lg:max-w-full lg:gap-[18px] lg:px-0 lg:py-12">
                    {children}
                </div>
            </div>
        </div>
    );
}

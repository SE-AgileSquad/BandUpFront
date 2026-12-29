export const REGISTER_METADATA = {
    register: "Create your account · BandUp",
    verify: "Verify your email · BandUp",
    success: "You’re all set · BandUp",
} as const;

export const REGISTER_LIMITS = {
    codeLength: 5,
    passwordMin: 10,
    resendCooldownMs: 60_000,
    codeTtlMs: 5 * 60_000,
    lockMs: 15 * 60_000,
    maxWrongAttempts: 3,
} as const;

export const MOCK_TAKEN_EMAIL = "taken@bandup.test";
export const MOCK_VALID_CODE = "12345";
export const MOCK_EXPIRED_CODE = "00000";

export const REGISTER_COPY = {
    title: "Create your account",
    subtitle: "Start with 3 free Writing checks and your first Reading passage.",
    fields: {
        displayName: { label: "Display name", placeholder: "Your name" },
        email: { label: "Email", placeholder: "you@example.com" },
        password: {
            label: "Password",
            placeholder: "At least 10 characters",
            helper: "Use 10+ characters with a mix of letters and numbers.",
        },
        confirmPassword: {
            label: "Repeat password",
            placeholder: "Repeat your password",
        },
    },
    errors: {
        displayName: "Enter your display name.",
        email: "Enter a valid email.",
        passwordLength: "Use at least 10 characters.",
        passwordMix: "Include both letters and numbers.",
        confirmPassword: "Repeat your password.",
        passwordMismatch: "Passwords do not match.",
        captcha: "Complete the CAPTCHA to continue.",
        captchaFailed: "CAPTCHA verification failed. Please complete it again.",
        terms: "Accept the terms to create your account.",
    },
    terms: {
        prefix: "I agree to the ",
        termsLabel: "Terms of Service",
        joiner: " and ",
        privacyLabel: "Privacy Policy",
        suffix: ".",
    },
    submit: "Create account →",
    submitting: "Creating account…",
    login: { prompt: "Already have an account?", link: "Log in" },
    emailTaken: {
        title: "Email already registered",
        description:
            "An account already uses this email. Sign in or reset your password.",
        signIn: "Sign in instead",
        reset: "Reset password",
    },
    generalError: {
        title: "Something went wrong",
        description:
            "We couldn’t create your account. Check your connection and try again.",
    },
} as const;

export const VERIFY_COPY = {
    verifyError: {
        title: "Something went wrong",
        description:
            "We couldn’t verify your code. Check your connection and try again.",
    },
    resendError: {
        title: "Something went wrong",
        description:
            "We couldn’t send a new code. Check your connection and try again.",
    },
} as const;

export const SUCCESS_COPY = {
    title: "You’re all set!",
    subtitle: "Your email is verified. Your first 3 Writing checks are on us.",
    imageSrc: "/images/auth/img_mascot_celebrating.png",
    imageAlt: "BandUp mascot celebrating",
    notice: {
        title: "Welcome to BandUp",
        description: "",
    },
    redirecting: "Taking you to your dashboard…",
} as const;

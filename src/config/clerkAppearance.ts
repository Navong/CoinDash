/**
 * Custom Clerk Appearance Configuration
 * Matches the crypto-dashboard design system
 */
export const clerkAppearance = {
  elements: {
    // Root container
    rootBox: "mx-auto w-full max-w-md",

    // Main card container
    card: "bg-white dark:bg-[#0f111a] shadow-2xl border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden",

    // Header
    headerTitle: "text-3xl font-black text-gray-900 dark:text-white tracking-tighter",
    headerSubtitle: "text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mt-1",

    // Social buttons
    socialButtonsBlockButton:
      "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-xl font-semibold text-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 active:scale-95 px-4 py-3",
    socialButtonsBlockButtonText: "font-semibold",
    socialButtonsBlockButtonArrow: "text-gray-400 dark:text-gray-500",
    socialButtonsBlockButtonIcon: "text-gray-600 dark:text-gray-400",

    // Primary form button
    formButtonPrimary:
      "bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-sm shadow-md hover:shadow-lg hover:shadow-indigo-500/50 transition-all duration-200 hover:-translate-y-0.5 active:scale-95 px-6 py-3 w-full",
    formButtonReset:
      "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 text-sm font-medium transition-colors",

    // Form fields
    formFieldInput:
      "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 dark:text-white text-sm px-4 py-3 transition-all duration-200",
    formFieldLabel:
      "text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-widest mb-2",
    formFieldErrorText:
      "text-xs text-red-600 dark:text-red-400 font-medium mt-1",
    formFieldSuccessText:
      "text-xs text-green-600 dark:text-green-400 font-medium mt-1",
    formFieldInputShowPasswordButton:
      "text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300",
    formFieldInputShowPasswordIcon:
      "text-gray-400 dark:text-gray-500",

    // Footer links
    footerActionLink:
      "text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-semibold text-sm transition-colors",
    footerActionText:
      "text-gray-500 dark:text-gray-400 text-sm",

    // Divider
    dividerLine: "bg-gray-200 dark:bg-gray-700",
    dividerText: "text-gray-500 dark:text-gray-400 text-xs font-bold uppercase tracking-widest",

    // Identity preview
    identityPreviewText: "text-gray-900 dark:text-white font-semibold text-sm",
    identityPreviewEditButton:
      "text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-medium text-sm transition-colors",

    // Form resend code link
    formResendCodeLink:
      "text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-semibold text-sm transition-colors",

    // Alert messages
    alertText: "text-sm font-medium",
    alertTextDanger: "text-red-600 dark:text-red-400",
    alertTextSuccess: "text-green-600 dark:text-green-400",

    // OTP input
    otpCodeFieldInput:
      "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 dark:text-white text-lg font-bold text-center",

    // Phone input
    phoneInputBox:
      "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl",
    phoneInputInput:
      "text-gray-900 dark:text-white text-sm",

    // Select
    selectButton:
      "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700 text-sm px-4 py-3",

    // Modal
    modalContent: "bg-white dark:bg-[#0f111a] rounded-2xl",
    modalBackdrop: "bg-black/50 backdrop-blur-sm",

    // Header back button
    headerBackButton:
      "text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors",

    // Form field hint
    formFieldHintText:
      "text-xs text-gray-500 dark:text-gray-400 mt-1",

    // Alternative methods
    alternativeMethodsBlockButton:
      "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 text-sm font-medium transition-colors",

    // Form field action
    formFieldAction:
      "text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-semibold text-sm transition-colors",
  },
  variables: {
    colorPrimary: "#6366f1",
    colorText: "#111827",
    colorTextSecondary: "#6b7280",
    colorBackground: "#ffffff",
    colorInputBackground: "#ffffff",
    colorInputText: "#111827",
    colorDanger: "#ef4444",
    colorSuccess: "#10b981",
    borderRadius: "0.75rem", // rounded-xl
    fontFamily: "Inter, sans-serif",
    fontSize: "0.875rem", // text-sm
  },
  layout: {
    socialButtonsPlacement: "top" as const,
    socialButtonsVariant: "blockButton" as const,
    showOptionalFields: false,
  },
};


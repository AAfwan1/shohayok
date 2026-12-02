
"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";

import {
  FiArrowLeft,
  FiHeart,
  FiShield,
  FiMail,
  FiUser,
  FiPhone,
  FiKey,
  FiArrowUpRight,
  FiAtSign,
  FiUsers,
  FiLock,
} from "react-icons/fi";

import {
  updateRegistrationField,
  registerAccount,
  verifyRegistrationEmail,
  loginAccount,
  requestPasswordReset,
  resetAccountPassword,
} from "@/redux/features/auth/authSlice";

import {
  Feedback,
  TextInput,
  PasswordInput,
} from "./AuthFormParts";

export default function AuthForm({ mode = "login" }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useDispatch();

  const {
    registration,
    codeSent,
    registerStatus,
    verifyStatus,
    loginStatus,
    forgotStatus,
    resetStatus,
  } = useSelector((state) => state.auth);

  const [form, setForm] = useState({
    identifier: "",
    password: "",
    confirmPassword: "",
    code: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [forgotCodeSent, setForgotCodeSent] = useState(false);

  const [feedback, setFeedback] = useState({
    message: "",
    type: "",
  });

  const sendingCode =
    mode === "register"
      ? registerStatus === "loading"
      : forgotStatus === "loading";

  const submitting =
    mode === "register"
      ? verifyStatus === "loading"
      : mode === "login"
        ? loginStatus === "loading"
        : resetStatus === "loading";

  const updateLocal = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const updateRegistration = (e) => {
    dispatch(
      updateRegistrationField({
        name: e.target.name,
        value: e.target.value,
      })
    );
  };

  const updateUsername = (e) => {
    const value = e.target.value
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, "")
      .slice(0, 20);

    dispatch(
      updateRegistrationField({
        name: "username",
        value,
      })
    );
  };

  const updateCode = (e) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 6);

    if (mode === "register") {
      dispatch(
        updateRegistrationField({
          name: "code",
          value,
        })
      );
    } else {
      setForm((prev) => ({
        ...prev,
        code: value,
      }));
    }
  };

  const notify = (message, type = "error") => {
    setFeedback({ message, type });
  };

  const clearFeedback = () => {
    setFeedback({ message: "", type: "" });
  };

  const validateRegistration = () => {
    if (
      !registration.name.trim() ||
      !registration.username.trim() ||
      !registration.phone.trim() ||
      !registration.email.trim()
    ) {
      notify("Unable to process your request. Please review your details.");
      return false;
    }

    if (
      !/^[a-z0-9_]{3,20}$/.test(registration.username) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(registration.email.trim()) ||
      registration.phone.trim().length < 7 ||
      registration.phone.trim().length > 20 ||
      registration.name.trim().length > 100
    ) {
      notify("Unable to process your request. Please review your details.");
      return false;
    }

    if (form.password.length < 8 || form.password.length > 72) {
      notify("Unable to process your request. Please review your details.");
      return false;
    }

    if (form.password !== form.confirmPassword) {
      notify("Unable to process your request. Please review your details.");
      return false;
    }

    return true;
  };

  // SEND REGISTRATION OR PASSWORD RESET CODE
  const handleGetCode = async () => {
    clearFeedback();

    if (mode === "register") {
      if (codeSent || sendingCode) return;
      if (!validateRegistration()) return;

      try {
        await dispatch(
          registerAccount({
            fullName: registration.name.trim(),
            username: registration.username.trim(),
            phone: registration.phone.trim(),
            email: registration.email.trim().toLowerCase(),
            password: form.password,
          })
        ).unwrap();

        notify(
          "If your information can be processed, verification instructions will be sent.",
          "success"
        );
      } catch {
        notify(
          "Unable to process your request right now. Please try again."
        );
      }

      return;
    }

    if (mode === "forgot") {
      const email = form.identifier.trim().toLowerCase();

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        notify("Unable to process your request. Please review your details.");
        return;
      }

      try {
        await dispatch(requestPasswordReset({ email })).unwrap();

        setForgotCodeSent(true);

        notify(
          "If an eligible account matches the information provided, password recovery instructions will be sent.",
          "success"
        );
      } catch {
        notify(
          "Unable to process your request right now. Please try again."
        );
      }
    }
  };

  // SUBMIT FORMS
  const handleSubmit = async (e) => {
    e.preventDefault();
    clearFeedback();

    // REGISTER: VERIFY EMAIL
    if (mode === "register") {
      if (!codeSent) {
        notify("Please complete the registration step first.");
        return;
      }

      if (!/^\d{6}$/.test(registration.code)) {
        notify(
          "Unable to verify your request. Please check the code and try again."
        );
        return;
      }

      try {
        await dispatch(
          verifyRegistrationEmail({
            email: registration.email.trim().toLowerCase(),
            code: registration.code,
          })
        ).unwrap();

        notify("Verification completed. You can now sign in.", "success");

        setTimeout(() => {
          router.push("/login?verified=1");
        }, 1000);
      } catch {
        notify(
          "Unable to verify your request. Please check the code and try again."
        );
      }

      return;
    }

    // LOGIN
    if (mode === "login") {
      if (!form.identifier.trim() || !form.password) {
        notify("Unable to sign in. Please check your details and try again.");
        return;
      }

      try {
        await dispatch(
          loginAccount({
            identifier: form.identifier.trim(),
            password: form.password,
          })
        ).unwrap();

        const next = searchParams.get("next");

        const redirectTo =
          next &&
          next.startsWith("/") &&
          !next.startsWith("//") &&
          !next.includes("\\")
            ? next
            : "/";

        router.replace(redirectTo);
        router.refresh();
      } catch {
        notify(
          "Invalid credentials. Please check your details and try again."
        );
      }

      return;
    }

    // RESET PASSWORD
    if (mode === "forgot") {
      if (!forgotCodeSent) {
        notify("Please request your password recovery code first.");
        return;
      }

      if (
        !/^\d{6}$/.test(form.code) ||
        form.password.length < 8 ||
        form.password.length > 72 ||
        form.password !== form.confirmPassword
      ) {
        notify("Unable to reset your password. Please review your details.");
        return;
      }

      try {
        await dispatch(
          resetAccountPassword({
            email: form.identifier.trim().toLowerCase(),
            code: form.code,
            password: form.password,
          })
        ).unwrap();

        notify("Password reset completed. Please sign in.", "success");

        setTimeout(() => {
          router.push("/login?reset=1");
        }, 1000);
      } catch {
        notify(
          "Unable to reset your password. Please check your details and try again."
        );
      }
    }
  };

  const content = {
    login: {
      eyebrow: "WELCOME BACK",
      title: "Welcome back.",
      subtitle: "Sign in to continue making a difference.",
      button: "Sign in to your account",
      sideTitle: "A little help can make a big difference.",
      sideText:
        "Connect with people who care, support meaningful causes, and become part of a community built around helping others.",
    },
    register: {
      eyebrow: "JOIN OUR COMMUNITY",
      title: "Create your account.",
      subtitle: "Your journey of making a difference starts here.",
      button: "Create my account",
      sideTitle: "Together, we can make a difference.",
      sideText:
        "Join Shohayok and become part of a community where kindness connects people and small actions create meaningful change.",
    },
    forgot: {
      eyebrow: "ACCOUNT RECOVERY",
      title: "Reset your password.",
      subtitle: "Verify your account and choose a new password.",
      button: "Reset my password",
      sideTitle: "Your journey doesn't stop here.",
      sideText:
        "Recover your account securely and continue being part of a community that believes in helping people.",
    },
  };

  const current = content[mode] || content.login;

  return (
    <main className="relative min-h-[calc(100vh-80px)] overflow-hidden bg-[#f5f8f4]">
      <div className="pointer-events-none absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full bg-[#176b45]/5 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-20 h-[450px] w-[450px] rounded-full bg-[#c9434b]/5 blur-3xl" />

      <div className="relative mx-auto grid min-h-[calc(100vh-80px)] max-w-[1440px] items-center gap-10 px-5 py-10 sm:px-8 lg:grid-cols-2 lg:gap-16 lg:px-12 lg:py-14">
        {/* BRAND PANEL */}
        <section className="relative hidden min-h-[690px] overflow-hidden rounded-[32px] bg-[#153b29] p-10 text-white shadow-2xl shadow-[#153b29]/10 lg:flex lg:flex-col lg:justify-between xl:p-14">
          <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full border border-white/[0.07]" />
          <div className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full border border-white/[0.07]" />
          <div className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-white/[0.035]" />

          <Link href="/" className="relative flex w-fit items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#176b45] shadow-lg">
              <FiHeart size={22} />
            </div>
            <span className="text-2xl font-black tracking-[-.06em]">
              shohayok<span className="text-[#ef7779]">.</span>
            </span>
          </Link>

          <div className="relative max-w-lg">
            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-4 py-2 text-[10px] font-bold tracking-[.18em] text-white/80">
              <span className="h-2 w-2 rounded-full bg-[#ef7779]" />
              {current.eyebrow}
            </div>

            <h2 className="text-5xl font-black leading-[1.08] tracking-[-.055em] xl:text-6xl">
              {current.sideTitle}
            </h2>

            <p className="mt-6 max-w-md text-sm leading-7 text-white/65">
              {current.sideText}
            </p>

            <div className="mt-12 rounded-2xl border border-white/10 bg-white/[0.06] p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-[#f0a0a0]">
                  <FiUsers size={20} />
                </div>
                <div>
                  <p className="text-sm font-bold">People helping people</p>
                  <p className="mt-1 text-xs text-white/50">
                    Together, we create impact.
                  </p>
                </div>
                <FiArrowUpRight className="ml-auto text-white/50" />
              </div>
            </div>
          </div>

          <div className="relative flex items-center justify-between border-t border-white/10 pt-6 text-[10px] font-semibold tracking-wide text-white/40">
            <span>TOGETHER, WE HELP. TOGETHER, WE GROW.</span>
            <span>© SHOHAYOK</span>
          </div>
        </section>

        {/* FORM */}
        <section className="mx-auto w-full max-w-[480px]">
          <Link
            href="/"
            className="mb-7 inline-flex items-center gap-2 text-xs font-bold text-[#77857b] transition hover:text-[#176b45]"
          >
            <FiArrowLeft />
            Back to home
          </Link>

          <div className="mb-7 lg:hidden">
            <Link href="/" className="inline-flex items-center gap-2">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#176b45] text-white">
                <FiHeart size={20} />
              </span>
              <span className="text-2xl font-black tracking-[-.06em] text-[#153b29]">
                shohayok<span className="text-[#c9434b]">.</span>
              </span>
            </Link>
          </div>

          <div className="rounded-[28px] border border-[#e9eee8] bg-white p-6 shadow-[0_20px_70px_rgba(21,59,41,0.06)] sm:p-9">
            <div className="mb-7">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#eaf3ec] text-[#176b45]">
                {mode === "login" ? (
                  <FiUser size={20} />
                ) : mode === "register" ? (
                  <FiHeart size={20} />
                ) : (
                  <FiLock size={20} />
                )}
              </div>

              <span className="text-[10px] font-black tracking-[.2em] text-[#176b45]">
                {current.eyebrow}
              </span>

              <h1 className="mt-2 text-3xl font-black leading-tight tracking-[-.055em] text-[#153b29] sm:text-[38px]">
                {current.title}
              </h1>

              <p className="mt-2 text-sm leading-6 text-[#829087]">
                {current.subtitle}
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {mode === "register" && (
                <>
                  <TextInput
                    label="Full name"
                    name="name"
                    value={registration.name}
                    onChange={updateRegistration}
                    placeholder="Your full name"
                    icon={FiUser}
                    autoComplete="name"
                    disabled={codeSent}
                  />

                  <TextInput
                    label="Username"
                    name="username"
                    value={registration.username}
                    onChange={updateUsername}
                    placeholder="e.g. tanim_123"
                    icon={FiAtSign}
                    autoComplete="username"
                    disabled={codeSent}
                    hint="3–20 characters. Letters, numbers and underscores only."
                  />

                  <TextInput
                    label="Phone number"
                    name="phone"
                    value={registration.phone}
                    onChange={updateRegistration}
                    placeholder="+880 1XXXXXXXXX"
                    icon={FiPhone}
                    autoComplete="tel"
                    disabled={codeSent}
                  />

                  <TextInput
                    label="Email address"
                    name="email"
                    value={registration.email}
                    onChange={updateRegistration}
                    placeholder="you@example.com"
                    type="email"
                    icon={FiMail}
                    autoComplete="email"
                    disabled={codeSent}
                  />

                  <PasswordInput
                    label="Password"
                    name="password"
                    value={form.password}
                    onChange={updateLocal}
                    visible={showPassword}
                    onToggle={() => setShowPassword((prev) => !prev)}
                    placeholder="Create a password"
                  />

                  <PasswordInput
                    label="Confirm password"
                    name="confirmPassword"
                    value={form.confirmPassword}
                    onChange={updateLocal}
                    visible={showConfirmPassword}
                    onToggle={() =>
                      setShowConfirmPassword((prev) => !prev)
                    }
                    placeholder="Re-enter your password"
                  />
                </>
              )}

              {mode === "login" && (
                <>
                  <TextInput
                    label="Email, phone number or username"
                    name="identifier"
                    value={form.identifier}
                    onChange={updateLocal}
                    placeholder="Enter your email, phone or username"
                    icon={FiUser}
                    autoComplete="username"
                  />

                  <PasswordInput
                    label="Password"
                    name="password"
                    value={form.password}
                    onChange={updateLocal}
                    visible={showPassword}
                    onToggle={() => setShowPassword((prev) => !prev)}
                  />

                  {/* FORGOT PASSWORD LINK */}
                  <div className="flex justify-end">
                    <Link
                      href="/forgot-password"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#dcebdd] bg-[#eaf3ec] px-3.5 py-2.5 text-xs font-extrabold text-[#176b45] transition hover:border-[#176b45] hover:bg-[#dcebdd]"
                    >
                      <FiLock size={13} />
                      Forgot password?
                      <FiArrowUpRight size={13} />
                    </Link>
                  </div>
                </>
              )}

              {mode === "forgot" && (
                <>
                  <TextInput
                    label="Email address"
                    name="identifier"
                    value={form.identifier}
                    onChange={updateLocal}
                    placeholder="Enter your email address"
                    type="email"
                    icon={FiMail}
                    autoComplete="email"
                  />

                  <PasswordInput
                    label="New password"
                    name="password"
                    value={form.password}
                    onChange={updateLocal}
                    visible={showPassword}
                    onToggle={() => setShowPassword((prev) => !prev)}
                    placeholder="Create a new password"
                  />

                  <PasswordInput
                    label="Confirm new password"
                    name="confirmPassword"
                    value={form.confirmPassword}
                    onChange={updateLocal}
                    visible={showConfirmPassword}
                    onToggle={() =>
                      setShowConfirmPassword((prev) => !prev)
                    }
                    placeholder="Re-enter your new password"
                  />
                </>
              )}

              {(mode === "register" || mode === "forgot") && (
                <div>
                  <label
                    htmlFor="code"
                    className="mb-2 block text-xs font-bold text-[#25392e]"
                  >
                    Verification code
                  </label>

                  <div className="flex gap-2">
                    <div className="group relative min-w-0 flex-1">
                      <FiKey className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9ba99f] transition group-focus-within:text-[#176b45]" />

                      <input
                        id="code"
                        name="code"
                        value={
                          mode === "register"
                            ? registration.code
                            : form.code
                        }
                        onChange={updateCode}
                        inputMode="numeric"
                        maxLength={6}
                        placeholder="6-digit code"
                        autoComplete="one-time-code"
                        className="w-full rounded-xl border border-[#e4eae4] bg-[#fbfcfa] py-3.5 pl-11 pr-3 text-sm tracking-wider text-[#153b29] outline-none transition placeholder:text-[#aab5ac] focus:border-[#176b45] focus:bg-white focus:ring-4 focus:ring-[#176b45]/10"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={handleGetCode}
                      disabled={
                        sendingCode ||
                        (mode === "register" && codeSent) ||
                        (mode === "forgot" && forgotCodeSent)
                      }
                      className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#eaf2eb] px-4 text-xs font-extrabold text-[#176b45] transition hover:bg-[#dcebdd] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {sendingCode ? (
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#176b45]/30 border-t-[#176b45]" />
                      ) : (mode === "register" && codeSent) ||
                        (mode === "forgot" && forgotCodeSent) ? (
                        "Code requested"
                      ) : (
                        "Get code"
                      )}
                    </button>
                  </div>

                  {mode === "register" && codeSent && (
                    <p className="mt-2 text-[11px] text-[#176b45]">
                      If your information can be processed, a verification
                      email will be sent.
                    </p>
                  )}

                  {mode === "forgot" && forgotCodeSent && (
                    <p className="mt-2 text-[11px] text-[#176b45]">
                      If an eligible account matches the information
                      provided, recovery instructions will be sent.
                    </p>
                  )}
                </div>
              )}

              <Feedback
                message={feedback.message}
                type={feedback.type}
                onClose={clearFeedback}
              />

              <button
                type="submit"
                disabled={submitting}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-[#176b45] py-4 text-sm font-extrabold text-white shadow-lg shadow-[#176b45]/15 transition duration-300 hover:-translate-y-0.5 hover:bg-[#125638] hover:shadow-xl hover:shadow-[#176b45]/20 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Please wait...
                  </>
                ) : (
                  <>
                    {current.button}
                    <FiArrowUpRight className="transition group-hover:translate-x-1 group-hover:-translate-y-1" />
                  </>
                )}
              </button>
            </form>

            <div className="my-7 flex items-center gap-3">
              <div className="h-px flex-1 bg-[#e9eee8]" />
              <span className="text-[10px] font-bold tracking-wider text-[#a2ada4]">
                SHOHAYOK COMMUNITY
              </span>
              <div className="h-px flex-1 bg-[#e9eee8]" />
            </div>

            {/* ACCOUNT SWITCH PANEL */}
            <div className="rounded-2xl border border-[#e1ebe1] bg-[#f7faf6] p-5 text-center">
              {mode === "login" ? (
                <>
                  <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#e4f0e5] text-[#176b45]">
                    <FiUsers size={18} />
                  </div>

                  <p className="text-sm font-extrabold text-[#153b29]">
                    New to Shohayok?
                  </p>

                  <p className="mt-1 text-xs leading-5 text-[#829087]">
                    Create an account and become part of our community.
                  </p>

                  <Link
                    href="/register"
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-[#176b45] bg-white px-4 py-3.5 text-sm font-extrabold text-[#176b45] transition hover:bg-[#176b45] hover:text-white"
                  >
                    Create your account
                    <FiArrowUpRight size={16} />
                  </Link>
                </>
              ) : (
                <>
                  <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#e4f0e5] text-[#176b45]">
                    <FiUser size={18} />
                  </div>

                  <p className="text-sm font-extrabold text-[#153b29]">
                    Already have an account?
                  </p>

                  <p className="mt-1 text-xs leading-5 text-[#829087]">
                    Sign in to continue using Shohayok.
                  </p>

                  <Link
                    href="/login"
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-[#176b45] bg-white px-4 py-3.5 text-sm font-extrabold text-[#176b45] transition hover:bg-[#176b45] hover:text-white"
                  >
                    Sign in to your account
                    <FiArrowUpRight size={16} />
                  </Link>
                </>
              )}
            </div>
          </div>

          <div className="mt-6 flex items-center justify-center gap-2 text-[10px] font-semibold text-[#a0aca2]">
            <FiShield className="text-[#176b45]" />
            Your information deserves to stay protected.
          </div>
        </section>
      </div>
    </main>
  );
}

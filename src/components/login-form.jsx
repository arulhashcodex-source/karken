import { cn } from "@/lib/utils";
import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/animate-ui/components/buttons/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "./animate-ui/components/base/alert-dialog";
import { useNavigate, useLocation } from "react-router-dom";
import { LiquidButton } from "./animate-ui/components/buttons/liquid";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { loginUser, loginTwoFAVerify } from "@/serviceApi/RegisterApi";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema } from "./validators/authValidatos";
import { useMutation } from "@tanstack/react-query";
import { TypingText } from "./animate-ui/primitives/texts/typing";
import {
  GoogleLogin,
  useGoogleLogin,
  useGoogleOAuth,
} from "@react-oauth/google";
import axios from "axios";
import ReCAPTCHA from "react-google-recaptcha";

import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Login } from "@/pages/auth";
import { email } from "zod";
import { useProfile } from "@/context/profileContext";

export function LoginForm({
  className,
  handleLogin,
  handleGoogleLogin,
  ...props
}) {
  const navigate = useNavigate();
  const { refetch } = useProfile();
  const [captcha, setCaptcha] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [captchaKey, setCaptchaKey] = useState(Date.now());
  const recaptchaRef = useRef(null);

  // const [formData, setFormData] = useState({
  //     email: "",
  //     password: ""
  // })
  const {
    register: login,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    mode: "onSubmit", // ✅ validate only on button click
    reValidateMode: "onChange", // ✅ validate on input change
  });

  const [showTwofa, setShowTwofa] = useState(false);
  const [tempLoginData, setTempLoginData] = useState(null); // Store login credentials
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState("");
  const [verifyingOtp, setVerifyingOtp] = useState(false);

  const email = watch("email");
  const password = watch("password");

  const isFilled = Boolean(email && password);

  useEffect(() => {
    const isTwoFA = localStorage.getItem("isTwoFA") === "true";
    if (isTwoFA) {
      setShowTwofa(true);
    }
  }, []);

  const verifyOtp = async () => {
    if (!otp || otp.length !== 6) {
      setOtpError("Please enter a valid 6-digit OTP");
      return;
    }

    setVerifyingOtp(true);
    try {
      const res = await loginTwoFAVerify(otp);
      toast.success(res.message || "2FA verified successfully!");
      setShowTwofa(false);
      setOtp("");

      // Store final tokens and navigate
      localStorage.removeItem("isTwoFA");
      localStorage.setItem("token", res.result.accessToken);
      localStorage.setItem("refreshToken", res.result.refreshToken);
      
      // Force refetch profile data for the new user
      refetch().then(() => {
        navigate("/");
      });
    } catch (err) {
      console.error(err);
      const errorMsg =
        err.response?.data?.message || "Invalid OTP. Please try again.";
      setOtpError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setVerifyingOtp(false);
    }
  };

  const loginMutation = useMutation({
    mutationFn: loginUser,
    onSuccess: (res, data) => {
      // Check if 2FA is required (strictly following the flow documentation)
      if (res.data.twoFARequired) {
        toast.info("Please enter your 2FA code");
        localStorage.setItem("token", res.data.tempToken); // Store temp token for 2FA verification
        localStorage.setItem("isTwoFA", "true");
        setTempLoginData(data); // Store credentials for later
        setShowTwofa(true);
        setCaptcha(null);
        recaptchaRef.current?.reset();
        return;
      }

      toast.success(res.data.message);
      setCaptcha(null);
      recaptchaRef.current?.reset();
      localStorage.setItem("token", res.data.result.accessToken);
      localStorage.setItem("refreshToken", res.data.result.refreshToken);
      
      // Force refetch profile data for the new user
      refetch().then(() => {
        navigate("/");
      });
    },
    onError: (error) => {
      const message = error?.response?.data?.message || "Login failed";
      setCaptcha(null);
      recaptchaRef.current?.reset();

      toast.error(message);

      const errorCode = error?.response?.data?.error;

      //  redirect unverified users
      if (
        errorCode === "USER_NOT_VERIFIED" ||
        message === "User not verified"
      ) {
        navigate("/resend", {
          state: { email: error?.response?.data?.email },
        });
      }
    },
  });
  const onSubmit = (data) => {
    console.log("Submitting login form with data:", data);
    if (!captcha) {
      toast.error("Please verify that you are not a robot");
      return;
    }

    loginMutation.mutate({
      ...data, // email, password
      captcha, // reCAPTCHA token
    });
  };

  const googleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        console.log("Google OAuth success, sending token to backend");

        // Send only the access token to backend
        // const res = await axios.post(
        //   "https://8fvfkzzv-3001.inc1.devtunnels.ms/api/auth/google-login",
        //   { accessToken: tokenResponse.access_token },
        // );
        //env
        const res = await axios.post(
          `${import.meta.env.VITE_API_URL}/auth/google-login`,
          { accessToken: tokenResponse.access_token },
        );

        console.log("Backend response:", res.data);
        const { accessToken, refreshToken } = res.data.result;

        if (!accessToken || !refreshToken) {
          toast.error("Google signup failed. Please try again.");
          return;
        }

        localStorage.setItem("token", accessToken);
        localStorage.setItem("refreshToken", refreshToken);
        toast.success("Signup successful!");

        // Force refetch profile data for the new user
        refetch().then(() => {
          navigate("/");
        });
      } catch (err) {
        console.error("Full error object:", err);
        console.error("Error response:", err.response);
        const errMessage =
          err.response?.data?.message || "Google signup failed";
        toast.error(errMessage);
      }
    },
    onError: (error) => {
      console.error("Google OAuth error:", error);
      toast.error("Google signup failed. Please try again.");
    },
  });

  return (
    <form
      className={cn("flex flex-col gap-6", className)}
      {...props}
      onSubmit={handleSubmit(onSubmit)}
    >
      <div className="flex flex-col items-center gap-2 text-center">
        {showTwofa ? (
          <>
            <h1 className="text-2xl font-bold">Enter Your 2FA Code</h1>
          </>
        ) : (
          <>
            <h1 className="text-2xl font-bold">Login to your account</h1>
            <p className="text-balance text-sm text-foreground">
              Enter your email below to login to your account
            </p>
          </>
        )}
      </div>

      <div className="grid gap-6">
        {!showTwofa ? (
          <>
            <div className="grid gap-2">
              <Label htmlFor="email" className="text-foreground">
                Email or Username
              </Label>
              <Input
                id="email"
                // type="email"
                placeholder="m@example.com or name123"
                name="email"
                // value={formData.email}
                // onChange={handleChange}
                {...login("email")}
              />
              {errors.email && (
                <TypingText
                  duration={50}
                  text={errors.email.message}
                  className="text-xs text-red-700 mt-1 italic"
                />
              )}
            </div>
            <div className="grid gap-2">
              <div className="flex items-center">
                <Label htmlFor="password">Password</Label>
                <a
                  href="/forget"
                  className="ml-auto text-sm underline-offset-4 hover:underline"
                >
                  Forgot your password?
                </a>
              </div>

              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  className="pr-10"
                  // value={formData.password}
                  // onChange={handleChange}
                  {...login("password")}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </Button>
              </div>
              {errors.password && (
                <TypingText
                  duration={50}
                  text={errors.password.message}
                  className="text-xs text-red-700 mt-1 italic"
                />
              )}

              <div></div>
            </div>
            {/* CAPTCHA */}
            {/* <div className="grid gap-2">
              <Label>Captcha</Label>

              <div className="flex items-center gap-3">
                <img
                  src={`/api/captcha?${captchaKey}`}
                  alt="captcha"
                  className="border rounded"
                />

                <button onClick={() => setCaptchaKey(Date.now())}>
                  Refresh
                </button>
              </div>

              <Input placeholder="Enter captcha" {...login("captcha")} />

              {errors.captcha && (
                <TypingText
                  duration={50}
                  text={errors.captcha.message}
                  className="text-xs text-red-700 mt-1 italic"
                />
              )}

              <Button
                type="submit"
                className="w-full"
                disabled={loginMutation.isPending}
              >
                {loginMutation.isPending ? "Logging in..." : "Login"}
              </Button>
            </div> */}

            {isFilled && (
              <ReCAPTCHA
                ref={recaptchaRef}
                sitekey={import.meta.env.VITE_RECAPTCHA_SITE_KEY}
                onChange={(token) => setCaptcha(token)}
                onExpired={() => setCaptcha(null)}
              />
            )}

            <Button
              type="submit"
              className="w-full"
              disabled={loginMutation.isPending || !captcha}
            >
              {loginMutation.isPending ? "Logging in..." : "Login"}
            </Button>
          </>
        ) : (
          <div>
            <Label htmlFor="password">Enter Otp</Label>
            <InputOTP
              maxLength={6}
              value={otp}
              onChange={(value) => {
                const onlyNumbers = value.replace(/\D/g, "");
                setOtp(onlyNumbers);
                setOtpError("");
              }}
              name="otp"
              containerClassName="mt-4"
            >
              <InputOTPGroup>
                <InputOTPSlot index={0} inputMode="numeric" pattern="[0-9]*" />
                <InputOTPSlot index={1} inputMode="numeric" pattern="[0-9]*" />
                <InputOTPSeparator />
              </InputOTPGroup>
              <InputOTPGroup>
                <InputOTPSlot index={2} inputMode="numeric" pattern="[0-9]*" />
                <InputOTPSlot index={3} inputMode="numeric" pattern="[0-9]*" />
              </InputOTPGroup>
              <InputOTPSeparator />
              <InputOTPGroup>
                <InputOTPSlot index={4} inputMode="numeric" pattern="[0-9]*" />
                <InputOTPSlot index={5} inputMode="numeric" pattern="[0-9]*" />
              </InputOTPGroup>
            </InputOTP>
            {otpError && (
              <TypingText
                duration={50}
                text={otpError}
                className="text-xs text-red-700 mt-2 italic"
              />
            )}

            <Button
              type="button"
              onClick={verifyOtp}
              className="w-full mt-4"
              disabled={verifyingOtp || otp.length !== 6}
            >
              {verifyingOtp ? "Verifying..." : "Verify OTP"}
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={() => {
                localStorage.removeItem("isTwoFA");
                localStorage.removeItem("token");
                setShowTwofa(false);
                setOtp("");
              }}
              className="w-full mt-2"
            >
              Back to Login
            </Button>
          </div>
        )}
      </div>

      <div className="relative text-center text-sm">
        <span className="relative z-10 bg-background px-2 text-foreground">
          Or continue with
        </span>

        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-border" />
        </div>
      </div>
      <div className="flex justify-center">
        <LiquidButton
          type="button"
          className="text-muted-foreground"
          onClick={() => googleLogin()}
        >
          <img
            width="25"
            height="25"
            src="https://img.icons8.com/color/48/google-logo.png"
            alt="google-logo"
          />
          <span className="ml-2">Signup with Google</span>
        </LiquidButton>
      </div>
      <div className="text-center text-sm">
        Don&apos;t have an account?{" "}
        <a href="/register" className="underline underline-offset-4">
          Sign up
        </a>
      </div>
    </form>
  );
}

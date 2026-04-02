import { cn } from "@/lib/utils";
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
import { LiquidButton } from "./animate-ui/components/buttons/liquid";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { TypingText } from "./animate-ui/primitives/texts/typing";
import { toast } from "sonner";
import { registerUser } from "../serviceApi/RegisterApi";
import { useNavigate } from "react-router-dom";
import {
  GoogleLogin,
  useGoogleLogin,
  useGoogleOAuth,
} from "@react-oauth/google";
import axios from "axios";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signupSchema } from "./validators/authValidatos";
import { useMutation } from "@tanstack/react-query";

export function SignupForm({ className, handleRegister, ...props }) {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [confirmshowPassword, setConfirmShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    trigger,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(signupSchema),
    mode: "onChange",
  });

  //   const onSubmit = async (data) => {
  //     try {
  //       const res = await registerUser(data);
  //       console.log(res, "Response");

  //       const message = res.data.message;
  //       toast.success(message);

  //       navigate("/otp", {
  //         state: { email: data.email },
  //       });
  //     } catch (error) {
  //       const errMessage =
  //         error.response?.data?.message || "Something went wrong";
  //       toast.error(errMessage);
  //     }
  //   };
  const registerMutation = useMutation({
    mutationFn: registerUser,
    onSuccess: (res, data) => {
      toast.success(res.data.message);

      navigate("/otp", {
        state: { email: data.email },
      });
    },
    onError: (error) => {
      const errMessage = error.response?.data?.message || "Registration failed";
      toast.error(errMessage);
    },
  });

  const onSubmit = (data) => {
    console.log("Submitting data:", data);
    registerMutation.mutate(data);
  };

  //   const googleLogin = useGoogleLogin({
  //     onSuccess: async (tokenResponse) => {
  //       try {
  //         console.log("Google OAuth success, token response:", tokenResponse);

  //         const userInfoResponse = await axios.get(
  //           "https://www.googleapis.com/oauth2/v3/userinfo",
  //           {
  //             headers: {
  //               Authorization: `Bearer ${tokenResponse.access_token}`,
  //             },
  //           }
  //         );

  //         const userInfo = userInfoResponse.data;
  //         console.log("User info from Google:", userInfo);

  //         const dataToSend = {
  //           email: userInfo.email,
  //           name: userInfo.name,
  //           googleId: userInfo.sub,
  //         };
  //         console.log("Sending to backend:", dataToSend);

  //         // Send user info to backend
  //         const res = await axios.post(
  //           "https://8fvfkzzv-3001.inc1.devtunnels.ms/api/auth/google-login",
  //           dataToSend
  //         );

  //         console.log("Backend response:", res.data);
  //         const { token, user } = res.data;

  //         localStorage.setItem("token", token);
  //         toast.success("Signup successful!");

  //         navigate("/");
  //       } catch (err) {
  //         console.error("Full error object:", err);
  //         console.error("Error response:", err.response);
  //         const errMessage = err.response?.data?.message || "Google signup failed";
  //         toast.error(errMessage);
  //       }
  //     },
  //     onError: (error) => {
  //       console.error("Google OAuth error:", error);
  //       toast.error("Google signup failed. Please try again.");
  //     },
  //   });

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

        localStorage.setItem("token", accessToken);
        localStorage.setItem("refreshToken", refreshToken);
        toast.success("Signup successful!");

        navigate("/");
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
    <div className="">
      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className={cn("flex flex-col gap-6", className)}
        {...props}
      >
        <div className="flex flex-col items-center gap-2 text-center">
          <h1 className="text-2xl font-bold">Sign up into new account</h1>
          <p className="text-balance text-sm text-foreground">
            Create a New Account & Enjoy Trading
          </p>
        </div>
        <div className=" h-[53vh] scrollbar-hidee overflow-y-auto">
          <div className="grid gap-6">
            <div className="grid gap-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                type="text"
                placeholder="Name"
                {...register("name")}
                onInput={(e) => {
                  e.target.value = e.target.value
                    .replace(/[^a-zA-Z_]/g, "")
                    .slice(0, 25);
                }}
              />
              {errors.name && (
                <TypingText
                  duration={50}
                  text={errors.name.message}
                  className="text-xs text-red-700 mt-1 italic"
                />
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                type="text"
                placeholder="Name@123"
                {...register("username")}
                onInput={(e) => {
                  e.target.value = e.target.value
                    .replace(/[^a-zA-Z0-9]/g, "")
                    .slice(0, 25);
                }}
              />

              {errors.username && (
                <TypingText
                  duration={50}
                  text={errors.username.message}
                  className="text-xs text-red-700 mt-1 italic"
                />
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="m@example.com"
                {...register("email")}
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
              <Label htmlFor="phone">Phone no</Label>
              <Input
                id="phone"
                inputMode="numeric"
                maxLength={10}
                {...register("phone")}
                onInput={(e) => {
                  e.target.value = e.target.value.replace(/\D/g, "");
                }}
              />
              {errors.phone && (
                <TypingText
                  duration={50}
                  text={errors.phone.message}
                  className="text-xs text-red-700 mt-1 italic"
                />
              )}
            </div>
            <div className="grid gap-2">
              <div className="flex items-center">
                <Label htmlFor="password">Password</Label>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  {...register("password", {
                    onChange: () => {
                      trigger("cnfPassword");
                    },
                  })}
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
            </div>
            <div className="grid gap-2">
              <div className="flex items-center">
                <Label htmlFor="cnfPassword">Confirm Password</Label>
              </div>
              <div className="relative">
                <Input
                  id="cnfPassword"
                  type={confirmshowPassword ? "text" : "password"}
                  {...register("cnfPassword")}
                />

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8"
                  onClick={() => setConfirmShowPassword(!confirmshowPassword)}
                >
                  {confirmshowPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </Button>
              </div>
              {errors.cnfPassword && (
                <TypingText
                  duration={50}
                  text={errors.cnfPassword.message}
                  className="text-xs text-red-700 mt-1 italic"
                />
              )}
            </div>
            <Button
              type="submit"
              className="w-full"
              disabled={registerMutation.isPending}
            >
              {registerMutation.isPending ? "Signing up..." : "Signup"}
            </Button>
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
            <AlertDialog>
              {/* <AlertDialogTrigger>Open Dialog</AlertDialogTrigger> */}
              <AlertDialogPopup>
                <AlertDialogHeader>
                  <AlertDialogTitle>Alert Dialog Title</AlertDialogTitle>
                  <AlertDialogDescription>
                    Alert Dialog Description
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction>Accept</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogPopup>
            </AlertDialog>
          </div>

          <div className="text-center text-sm mt-2">
            Already&apos;t have an account?{" "}
            <a href="/login" className="underline underline-offset-4">
              Login
            </a>
          </div>
          <div className="text-center text-sm">
            Didn&apos;t recieve activation mail?{" "}
            <a href="/resend" className="underline underline-offset-4">
              Resend
            </a>
          </div>
        </div>
      </form>
    </div>
  );
}

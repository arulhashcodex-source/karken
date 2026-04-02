import { cn } from "@/lib/utils";
import { useState } from "react";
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
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  InputOTPSeparator,
} from "@/components/ui/input-otp";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { verifyOtpForLoggedUsers } from "../serviceApi/RegisterApi";
import { useNavigate, useLocation } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { resetPasswordSchema } from "./validators/authValidatos";
import { useMutation } from "@tanstack/react-query";
import { TypingText } from "./animate-ui/primitives/texts/typing";
import { useForm, Controller } from "react-hook-form";

export function ResetForm({ className, handleReset, ...props }) {
  const location = useLocation();
  const navigate = useNavigate();

  const email = location.state?.email;

  const {
    control,
    register: reset,
    handleSubmit,
    trigger,
    getValues,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(resetPasswordSchema),
    mode: "onChange", 
  });

  // 🔐 Verify OTP / Reset Password
  const forgetPasswordMutation = useMutation({
    mutationFn: verifyOtpForLoggedUsers,

    onSuccess: (res) => {
      toast.success(res.data.message);
      navigate("/login");

      // const { accessToken, refreshToken } = res.data.result || {};

      // if (accessToken) {
      //   localStorage.setItem("token", accessToken);
      //   localStorage.setItem("refreshToken", refreshToken);
      //   navigate("/");
      // }
    },

    onError: (error) => {
      const message = error?.response?.data?.message;

      if (message === "Email is required") {
        toast.error("Email is required");
        navigate("/forget");
      } else {
        toast.error(message || "Something went wrong");
      }
    },
  });

  const onSubmit = (data) => {
    if (!email) {
      toast.error("Email is missing");
      navigate("/forget");
      return;
    }

    forgetPasswordMutation.mutate({
      ...data,
      email,
    });
  };

  const [showPassword, setShowPassword] = useState(false);
  const [confirmshowPassword, setConfirmShowPassword] = useState(false);
  //   const [loading, setLoading] = useState(false);
  //   const [otp, setOtp] = useState("");

  //   const email = state?.email;
  //   const [formData, setFormData] = useState({
  //     email: email,
  //     otp: "",
  //     password: "",
  //     cnfPassword: "",
  //   });

  // const handleChange = (e) => {
  //     const { name, value } = e.target
  //     setFormData(prev => ({
  //         ...prev,
  //         [name]: value,
  //     }))
  // }
  // const validate = () => {
  //     const newErrors = {}

  //     if (!formData.otp) {
  //         newErrors.otp = "OTP is required"
  //     } else if (formData.otp.length !== 6) {
  //         newErrors.otp = "OTP must be 6 digits"
  //     } else if (!/^\d{6}$/.test(formData.otp)) {
  //         newErrors.otp = "OTP must contain only digits"
  //     } else if (formData.otp === "123456") {
  //         newErrors.otp = "Invalid OTP"
  //     }

  //     if (!formData.password) {
  //         newErrors.password = "Password is required"
  //     } else if (formData.password.length < 8) {
  //         newErrors.password = "Password must be at least 8 characters long"
  //     } else if (!passwordRegex.test(formData.password)) {
  //         newErrors.password =
  //             "Password must contain uppercase, lowercase, number & special character"
  //     }

  //     if (!formData.cnfPassword) {
  //         newErrors.cnfPassword = "Confirm your password"
  //     } else if (formData.password !== formData.cnfPassword) {
  //         newErrors.cnfPassword = "Passwords do not match"
  //     }

  //     // console.log(newErrors)
  //     setErrors(newErrors)
  //     return Object.keys(newErrors).length === 0
  // }
  // const onSubmit = async (e) => {
  //         e.preventDefault()
  //     if (!validate()) {
  //         toast.warning("Form incomplete", {
  //             description: "Please fill all required fields.",
  //         });
  //         return;
  //     }

  //     try {
  //         const res = await verifyOtpForLoggedUsers(formData)
  //         console.log(res, "Response")

  //         const message = res.data.message;
  //         toast.success(message)

  //          navigate('/login', {
  //     state: { email: formData.email }
  //   })
  //     } catch (error) {
  //         const errMessage = error.response?.data?.message || "Something went wrong";
  //         toast.error(errMessage)
  //     }

  //     // registerUser(formData)

  //     // handleRegister(e)

  // }

  // const passwordRegex =
  //     /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/

  return (
    <form
      className={cn("flex flex-col gap-6", className)}
      {...props}
      onSubmit={handleSubmit(onSubmit)}
    >
      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-2xl font-bold">Reset Password</h1>
        <p className="text-balance text-sm text-muted-foreground">
          Craete a New Password
        </p>
      </div>
      <div className="grid gap-6">
        <div className="grid gap-2">
          <div className="flex items-center">
            <Label htmlFor="password">Enter Otp</Label>
          </div>
          {/* OTP Input */}
          <Controller
            name="otp"
            control={control}
            render={({ field }) => (
              <InputOTP
                maxLength={6}
                {...reset("otp")}

                // value={field.value || ""}
                onChange={field.onChange}
                containerClassName="mt-4"
              >
                <InputOTPGroup>
                  <InputOTPSlot index={0} />
                  <InputOTPSlot index={1} />
                  <InputOTPSeparator />
                </InputOTPGroup>

                <InputOTPGroup>
                  <InputOTPSlot index={2} />
                  <InputOTPSlot index={3} />
                </InputOTPGroup>

                <InputOTPSeparator />

                <InputOTPGroup>
                  <InputOTPSlot index={4} />
                  <InputOTPSlot index={5} />
                </InputOTPGroup>
              </InputOTP>
            )}
          />
          {errors.otp && (
            <TypingText
              duration={50}
              text={errors.otp.message}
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
              name="password"
              // value={formData.password}
              // onChange={handleChange}
              {...reset("password", {
                onChange: () => {
                  trigger("cnfPassword");
                  console.log("Triggered cnfPassword");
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
              // name="cnfPassword"
              //   value={formData.cnfPassword}
              //   onChange={handleChange}
              {...reset("cnfPassword")}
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
            {errors.cnfPassword && (
              <TypingText
                duration={50}
                text={errors.cnfPassword.message}
                className="text-xs text-red-700 mt-1 italic"
              />
            )}
          </div>
        </div>
        <Button type="submit" className="w-full">
          Reset
        </Button>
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

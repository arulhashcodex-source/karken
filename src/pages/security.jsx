import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { TypingText } from "@/components/animate-ui/primitives/texts/typing";
import { Zoom } from "@/components/animate-ui/primitives/effects/zoom";
import { Card } from "@/components/ui/card";
import { IdCard, UserLock, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter, DialogBody
} from "@/components/animate-ui/components/radix/dialog";
import { Input } from "@/components/ui/input";
import { Click } from "@/components/animate-ui/primitives/effects/click";
import { QRCodeCanvas } from "qrcode.react";
import Loader from "../utils/loader.jsx";
import {
  setupTwoFA,
  verifyTwoFA,
  disableTwoFA,
  resetPassword,
  getUserProfile,
} from "../serviceApi/RegisterApi.jsx";
import { toast } from "sonner";
import { useProfile } from "@/context/profileContext";

export const changePasswordSchema = z
  .object({
    oldPassword: z.string().optional(),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/,
        "Password must contain uppercase, lowercase, number & special character",
      ),
    cnfPassword: z.string().min(1, "Confirm your password"),
  })
  .refine((data) => data.password === data.cnfPassword, {
    message: "Passwords do not match",
    path: ["cnfPassword"],
  });

export default function Security() {
  const [open, setOpen] = React.useState(false);
  const [openDisable, setOpenDisable] = React.useState(false);
  const [openpassword, setOpenpassword] = React.useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [twoFAEnabled, setTwoFAEnabled] = useState(false);
  const [qrCode, setQrCode] = useState("");
  const [qrCodeImage, setQrCodeImage] = useState("");
  const [manualCode, setManualCode] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [qrFetched, setQrFetched] = useState(false);
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    trigger,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(changePasswordSchema),
    mode: "onChange",
  });

  const { profile, refetch, isLoading: profileLoading } = useProfile();

  const isPassword = profile?.isPassword;
  const userEmail = profile?.email;
  console.log("isPassword:", isPassword);

  useEffect(() => {
    if (profile) {
      setTwoFAEnabled(profile.twoFAEnabled);
      setIsLoading(false);
    } else if (!profileLoading) {
      setIsLoading(false);
    }
  }, [profile, profileLoading]);

  const handleEnable2FA = async () => {
    console.log("Enable button clicked");
    setOpen(true);
    if (!qrFetched) {
      setLoading(true);
      try {
        console.log("Calling setupTwoFA API");
        const res = await setupTwoFA();
        console.log("API response:", res);
        
        // Raw URI for manual entry / canvas
        setQrCode(res.result.otpauth_url);
        // Pre-rendered image from backend
        setQrCodeImage(res.result.qrCode);
        setManualCode(res.result.manualCode);
        
        setQrFetched(true);
        toast.success("2FA code fetched");
      } catch (err) {
        console.error(err);
        toast.error(err.response?.data?.message || "Failed to fetch 2FA QR");
        setOpen(false);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleVerifyOTP = async () => {
    if (!otp) {
      toast.error("Enter OTP");
      return;
    }

    setLoading(true);
    try {
      const res = await verifyTwoFA(otp);
      toast.success(res.message);
      setTwoFAEnabled(true);
      setOpen(false);
      setOtp("");
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  //   const handleDisable2FA = async () => {
  //     try {
  //       const res = await disableTwoFA();
  //       toast.success(res.message);
  //       setTwoFAEnabled(false);
  //       setQrFetched(false);
  //     } catch (err) {
  //       console.error(err);
  //       toast.error(err.response?.data?.message || "Failed to disable 2FA");
  //     }
  //   };

  const handleDisable2FA = async () => {
    if (!otp) {
      toast.error("Please enter OTP");
      return;
    }

    try {
      setLoading(true);

      const res = await disableTwoFA(otp);

      toast.success(res.message || "2FA disabled successfully");

      setTwoFAEnabled(false);
      setQrFetched(false);
      setOtp("");
      setOpenDisable(false);
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to disable 2FA");
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async (data) => {
    if (!profile?.email) {
      toast.error("User email not found. Please refresh.");
      return;
    }

    try {
      setLoading(true);

      const res = await resetPassword({
        email: profile.email,
        password: data.password,
        oldPassword: isPassword ? data.oldPassword : "",
      });

      toast.success(res.data.message || "Password updated successfully");
      await refetch();
      setOpenpassword(false);
      reset();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to update password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4">
      {isLoading && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center
                                      bg-background/60 backdrop-blur-md
                                      pointer-events-none  animate-in fade-in duration-300"
        >
          <Loader />
        </div>
      )}
      <div className="mt-5">
        <TypingText text="Security" className="text-3xl font-bold" />
      </div>
      <div className="mt-8 sm:mt-12 py-4 sm:py-6 px-4 sm:px-6 md:px-8 flex items-center justify-center">
        <Zoom delay={200} initialScale={0.3}>
          <Card className="p-4 h-full w-full">
            <div className="w-full max-w-4xl">
              <div className="rounded-lg p-4 sm:p-6 md:p-8">
                <div className="flex flex-col md:flex-col items-start gap-4 mb-8 pb-6">
                  <div className="flex justify-between items-center md:flex-nowrap flex-wrap  gap-5 w-full">
                    <div className="flex gap-4 items-center">
                      <div>
                        <IdCard />
                      </div>
                      <div>
                        <div className="text-lg">Google Authenticator</div>
                        <div className="text-sm text-muted-foreground">
                          Verify using time-based OTPs generated via Google
                          Authenticator App (recommended) Change/lost device?
                        </div>
                      </div>
                    </div>
                    <div>
                      {twoFAEnabled ? (
                        <Button
                          onClick={() => setOpenDisable(true)}
                          variant="destructive"
                        >
                          Disable 2FA
                        </Button>
                      ) : (
                        <Button onClick={handleEnable2FA}>Enable 2FA</Button>
                      )}
                    </div>
                  </div>
                  <div className="flex justify-between items-center md:flex-nowrap flex-wrap  gap-5 mt-5 w-full">
                    <div className="flex gap-4 items-center">
                      <div>

                        <UserLock />
                      </div>
                      <div>
                        <div className="text-lg">Password</div>
                        <div className="text-sm text-muted-foreground">
                          Change your password regularly to prevent unauthorized
                          access
                        </div>
                      </div>
                    </div>
                    <div>
                      <Button onClick={() => setOpenpassword(true)}>
                        Change
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </Zoom>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Google Authenticator</DialogTitle>
            <DialogDescription>
              Install google autheticator app and scan QR Code (or) If you are
              unable to scan the QR code, please enter this code manually.{" "}
            </DialogDescription>
          </DialogHeader>

          <DialogBody className="glass-scroll">
            <div className="input_box mb-5 mt-5">
              <Input
                type="text"
                readOnly
                value={manualCode}
                className="w-full px-4 sm:px-5 py-2 sm:py-3 rounded-md border border-[#818898] bg-transparent text-[var(--foreground)] text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-[var(--primary)] dark:border-[#505050] transition-colors"
              />
              <div
                className="text-[#818898] cursor-pointer mt-2 text-right text-sm hover:text-[var(--foreground)] transition-colors dark:text-[#a0a0a0]"
                onClick={() => {
                  navigator.clipboard.writeText(manualCode);
                  toast.success("Manual code copied!");
                }}
              >
                Copy
              </div>
            </div>
            <div className="flex justify-center">
              <div
                style={{
                  border: "4px solid var(--input)",
                  borderRadius: "16px",
                  padding: "10px",
                  display: "inline-block",
                  background: "#0b0f1a",
                }}
              >
                <div className="relative">
                  {qrCodeImage ? (
                    <img
                      src={qrCodeImage}
                      alt="2FA QR Code"
                      width={200}
                      height={200}
                      className="mx-auto"
                    />
                  ) : (
                    <QRCodeCanvas
                      value={qrCode || ""}
                      size={200}
                    />
                  )}
                </div>
              </div>
            </div>

            <div className="mt-5">
              <label className="text-lg text-muted-foreground">
                Enter Your Code
              </label>
              <Input
                placeholder="Enter Code"
                className="mt-2"
                maxLength={6}
                value={otp}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, ""); // digits only
                  setOtp(value);
                }}
              />
            </div>
          </DialogBody>

          <DialogFooter>
            <Button onClick={handleVerifyOTP} disabled={loading}>
              {loading ? "Verifying..." : "Submit"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={openpassword} onOpenChange={setOpenpassword}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change Password</DialogTitle>
          </DialogHeader>
          <DialogBody className="glass-scroll">

            <form onSubmit={handleSubmit(handlePasswordReset)}>
              {/* <div className="mt-3">
              <label className="text-lg text-muted-foreground">
                Enter Old Password
              </label>
              <div className="relative mt-2">
                <Input
                  type={showOldPassword ? "text" : "password"}
                  placeholder="Enter Old Password"
                  {...register("oldPassword")}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8"
                  onClick={() => setShowOldPassword(!showOldPassword)}
                >
                  {showOldPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </Button>
              </div>
              {errors.oldPassword && (
                <TypingText
                  duration={50}
                  text={errors.oldPassword.message}
                  className="text-xs text-red-700 mt-1 italic"
                />
              )}
            </div> */}
              {isPassword && (
                <div className="mt-3">
                  <label className="text-lg text-muted-foreground">
                    Enter Old Password
                  </label>

                  <div className="relative mt-2">
                    <Input
                      type={showOldPassword ? "text" : "password"}
                      placeholder="Enter Old Password"
                      {...register("oldPassword", {
                        required: "Old password is required",
                      })}
                    />

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8"
                      onClick={() => setShowOldPassword(!showOldPassword)}
                    >
                      {showOldPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                  </div>

                  {errors.oldPassword && (
                    <TypingText
                      duration={50}
                      text={errors.oldPassword.message}
                      className="text-xs text-red-700 mt-1 italic"
                    />
                  )}
                </div>
              )}

              {/* INFO TEXT FOR GOOGLE LOGIN USERS */}
              {/* {!isPassword && (
              <p className="mt-2 text-sm text-blue-600 italic">
                This account was logged in with Google. Please set a new
                password.
              </p>
            )} */}

              <div className="mt-3">
                <label className="text-lg text-muted-foreground">
                  Enter New Password
                </label>
                <div className="relative mt-2">
                  <Input
                    type={showNewPassword ? "text" : "password"}
                    placeholder="Enter New Password"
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
                    onClick={() => setShowNewPassword(!showNewPassword)}
                  >
                    {showNewPassword ? (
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
              <div className="mt-3">
                <label className="text-lg text-muted-foreground">
                  Re-Enter New Password
                </label>
                <div className="relative mt-2">
                  <Input
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Re-Enter New Password"
                    {...register("cnfPassword")}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? (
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
              <div className="flex justify-center mt-5">
                <Button type="submit" disabled={loading}>
                  {loading ? "Updating..." : "Submit"}
                </Button>
              </div>
            </form>
          </DialogBody>

        </DialogContent>
      </Dialog>
      <Dialog open={openDisable} onOpenChange={setOpenDisable}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Disable Google Authenticator</DialogTitle>
            <DialogDescription>
              To disable 2FA, please enter the OTP from your Google
              Authenticator app.
            </DialogDescription>
          </DialogHeader>
          <DialogBody className="glass-scroll space-y-4">

          <div className="mt-5">
            <label className="text-lg text-muted-foreground">
              Enter OTP Code
            </label>
            <Input
              placeholder="Enter OTP Code"
              className="mt-2"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={6}
              value={otp}
              onChange={(e) => {
                const value = e.target.value.replace(/\D/g, ""); // digits only
                setOtp(value);
              }}
            />
          </div>
          </DialogBody>
          <DialogFooter>
          <div className="flex justify-center mt-5">
            <Button
              onClick={handleDisable2FA}
              variant="destructive"
              disabled={loading}
            >
              {loading ? "Disabling..." : "Confirm Disable"}
            </Button>
          </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

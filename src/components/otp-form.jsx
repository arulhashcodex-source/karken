import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot, InputOTPSeparator
} from "@/components/ui/input-otp";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "sonner";
import { verifyOtp } from "../serviceApi/RegisterApi";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema } from "./validators/authValidatos";
import { useMutation } from "@tanstack/react-query";
import { TypingText } from "./animate-ui/primitives/texts/typing";

export function OTPForm(props) {
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const [otp, setOtp] = useState("");
  const email = location.state?.email || "";

  const handleSubmit = async (e) => {
    e.preventDefault();

    // const otp = e.target.otp.value;

    const otp = e.target.otp.value;
    console.log(otp, "otp value");
    // const otpInput = document.getElementById("otp");
    // const otp = otpInput?.value ?? "";

    if (!otp || otp.length !== 6) {
      toast.warning("Please enter the 6-digit verification code.");
      return;
    }

    setLoading(true);
    try {
      // send email if available to help backend identify user
      //   const payload = email ? { email, otp } : { otp };
      const payload = { email, otp };
      console.log(payload, "payload");
      const res = await verifyOtp(payload);
      const message = res?.data?.message || "OTP verified successfully";
      toast.success(message);
      navigate("/login");
    } catch (error) {
      const errMessage =
        error?.response?.data?.message || "invalid OTP ";
      toast.error(errMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card {...props}>
      <CardHeader>
        <CardTitle>Enter verification code</CardTitle>
        <CardDescription className="text-foreground">
          We sent a 6-digit code to your email.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="otp">Verification code</FieldLabel>
              <InputOTP maxLength={6} id="otp" >
                {/* <InputOTPGroup className="gap-2.5 *:data-[slot=input-otp-slot]:rounded-md *:data-[slot=input-otp-slot]:border"> */}
                <InputOTPGroup>
                  <InputOTPSlot
                    index={0}
                    className="border border-[var(--ring)]"
                    value={otp[0]}
                    onChange={(e) => setOtp(e.target.value)}
                  />
                  <InputOTPSlot
                    index={1}
                    className="border border-[var(--ring)]"
                    value={otp[1]}
                    onChange={(e) => setOtp(e.target.value)}
                  />
                  <InputOTPSeparator />
                </InputOTPGroup>
                <InputOTPGroup>

              
                <InputOTPSlot
                  index={2}
                  className="border border-[var(--ring)]"
                  value={otp[2]}
                  onChange={(e) => setOtp(e.target.value)}
                />
                <InputOTPSlot
                  index={3}
                  className="border border-[var(--ring)]"
                  value={otp[3]}
                  onChange={(e) => setOtp(e.target.value)}
                />
                <InputOTPSeparator />
                </InputOTPGroup>
                <InputOTPGroup>
                <InputOTPSlot
                  index={4}
                  className="border border-[var(--ring)]"
                  value={otp[4]}
                  onChange={(e) => setOtp(e.target.value)}
                />
                <InputOTPSlot
                  index={5}
                  className="border border-[var(--ring)]"
                  value={otp[5]}
                  onChange={(e) => setOtp(e.target.value)}
                />
              </InputOTPGroup>
            </InputOTP>
            <FieldDescription className="text-foreground">
              Enter the 6-digit code sent to your email.
            </FieldDescription>
          </Field>
          <FieldGroup className="text-center">
            <Button type="submit" disabled={loading} >
              {loading ? "Verifying..." : "Verify"}
            </Button>
            <FieldDescription className="text-center text-foreground">
              Didn&apos;t receive the code? <a href="/resend">Resend</a>
            </FieldDescription>
          </FieldGroup>
        </FieldGroup>
      </form>
    </CardContent>
    </Card >
  );
}

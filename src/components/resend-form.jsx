import { cn } from "@/lib/utils";
import { Button } from "@/components/animate-ui/components/buttons/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { resendOtp } from "../serviceApi/RegisterApi";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { resendSchema } from "./validators/authValidatos";
import { useMutation } from "@tanstack/react-query";
import { TypingText } from "./animate-ui/primitives/texts/typing";

export function ResendForm({ className, ...props }) {
  const navigate = useNavigate();

  const {
    register : resend,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(resendSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
  });

  const resendMutation = useMutation({
    mutationFn: resendOtp,

    onSuccess: (res, variables) => {
      toast.success(res.data?.message || "OTP sent");
      navigate("/otp", {
        state: { email: variables.email },
      });
    },

    onError: (error) => {
      toast.error(
        error?.response?.data?.message || "Failed to resend OTP"
      );
    },
  });

  const onSubmit = (data) => {
    resendMutation.mutate(data);
  };

  return (
    <form
      className={cn("flex flex-col gap-6", className)}
      onSubmit={handleSubmit(onSubmit)}
      {...props}
    >
      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-2xl font-bold">Resend Verification Mail</h1>
        <p className="text-sm text-foreground">
          Enter your email to resend OTP
        </p>
      </div>

      <div className="grid gap-6">
        <div className="grid gap-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="m@example.com"
            {...resend("email")}
          />

          {errors.email && (
            <TypingText
              duration={50}
              text={errors.email.message}
              className="text-xs text-red-700 mt-1 italic"
            />
          )}
        </div>

        <Button
          type="submit"
          className="w-full"
          disabled={resendMutation.isPending}
        >
          {resendMutation.isPending ? "Sending..." : "Resend"}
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

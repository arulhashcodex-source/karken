import { cn } from "@/lib/utils";
import { Button } from "@/components/animate-ui/components/buttons/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { forgetPassword } from "../serviceApi/RegisterApi";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { forgetPasswordSchema } from "./validators/authValidatos";
import { useMutation } from "@tanstack/react-query";
import { TypingText } from "./animate-ui/primitives/texts/typing";

export function ForgetForm({ className, ...props }) {
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(forgetPasswordSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
  });

  const forgetPasswordMutation = useMutation({
    mutationFn: forgetPassword,

    onSuccess: (res, variables) => {
      toast.success(res.data.message || "OTP sent to your email");

      //  Move to OTP / Reset page with email
      navigate("/reset", {
        state: { email: variables.email },
      });
    },

    onError: (error) => {
      toast.error(
        error?.response?.data?.message || "Failed to send reset email"
      );
    },
  });

  const onSubmit = (data) => {
    forgetPasswordMutation.mutate(data);
  };

  return (
    <form
      className={cn("flex flex-col gap-6", className)}
      onSubmit={handleSubmit(onSubmit)}
      {...props}
    >
      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-2xl font-bold">Forget Password?</h1>
        <p className="text-sm text-foreground">
          Enter your email to receive a reset OTP
        </p>
      </div>

      <div className="grid gap-6">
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

        <Button
          type="submit"
          className="w-full"
          disabled={forgetPasswordMutation.isPending}
        >
          {forgetPasswordMutation.isPending ? "Sending..." : "Send"}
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

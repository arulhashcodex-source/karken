import { z } from "zod";

export const signupSchema = z.object({
    name: z
        .string()
        .min(1, "Name is required")
        .regex(/^[A-Za-z_]+$/, "Only letters and underscore (_) allowed")
        .max(25, "Name must be within 25 characters"),

    email: z
        .string()
        .min(1, "Email is required")
        .email("Invalid email format")
        .max(35, "Email must be within 35 characters"),

    phone: z
        .string()
        .length(10, "Phone number must be 10 digits"),

    password: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .regex(
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/,
            "Password must contain uppercase, lowercase, number & special character"
        ),

    cnfPassword: z.string().min(1, "Confirm your password"),
}).refine((data) => data.password === data.cnfPassword, {
    message: "Passwords do not match",
    path: ["cnfPassword"],
});

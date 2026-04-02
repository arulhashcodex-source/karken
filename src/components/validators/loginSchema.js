import { z } from "zod";

export const loginSchema = z.object({
    name: z
        .string()
        .min(1, "Enter Username or Email"),
    // .email("Invalid email format")
    // .max(35, "Email must be within 35 characters"),

    password: z
        .string()
        .min(1, "Password is required"),
    // .min(8, "Password must be at least 8 characters")
    // .regex(
    //     /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/,
    //     "Password must contain uppercase, lowercase, number & special character"
    // ),
});

export const resetSchema = z.object({
    otp: z
        .string()
        .length(6, "OTP must be 6 digits")
        .refine(
            (val) => /^\d{6}$/.test(val) && val !== "123456",
            (val) => ({
                message: val === "123456" ? "Invalid OTP" : "OTP must contain only digits",
            }),
        ),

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

export const updateProfile = z.object({
    name: z
        .string()
        .min(1, "Name is required")
        .regex(/^[A-Za-z_]+$/, "Only letters and underscore (_) allowed")
        .max(25, "Name must be within 25 characters"),
    username: z
        .string()
        .min(3, "Username must be at least 3 characters")
        .regex(/^[A-Za-z0-9_]+$/, "Only letters, numbers, and underscore (_) allowed")
        .max(25, "Username must be within 25 characters"),
    email: z
        .string()
        .min(1, "Email is required")
        .email("Invalid email format")
        .max(35, "Email must be within 35 characters"),

    phone: z
        .string()
        .length(10, "Phone number must be 10 digits"),
})

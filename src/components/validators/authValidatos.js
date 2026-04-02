import { z } from "zod";

export const loginSchema = z.object({
    email: z
        .string()
        .min(1, " Enter your email  or username"),
    // .email("Invalid email format")
    // .max(35, "Email must be within 35 characters"),

    password: z
        .string()
        .min(1, "Password is required"),
    // .regex(
    //     /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/,
    //     "Password must contain uppercase, lowercase, number & special character"
    // ),
    // captcha: z
    //     .string()
    //     .min(1, "Captcha is required"),
});

export const signupSchema = z.object({
    name: z
        .string()
        .min(1, "Name is required")
        .regex(/^[A-Za-z_]+$/, "Only letters and underscore (_) allowed")
        .max(25, "Name must be within 25 characters"),

    username: z
        .string()
        .min(3, "Username must be at least 3 characters")
        .regex(/^[A-Za-z0-9_]+$/, "Only letters, numbers, and underscore (_) allowed")
        .max(15, "Username must be within 15 characters"),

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

export const resetPasswordSchema = z
    .object({
        otp: z
            .string()
            .regex(/^\d{6}$/, "OTP must be exactly 6 digits"),

        password: z
            .string()
            .min(8, "Password must be at least 8 characters")
            .regex(
                /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/,
                "Password must contain uppercase, lowercase, number & special character"
            ),

        cnfPassword: z.string().min(1, "Confirm your password"),
    })
    .refine((data) => data.password === data.cnfPassword, {
        message: "Passwords do not match",
        path: ["cnfPassword"],
    })


export const otpSchema = z.object({
    otp: z
        .string()
        .length(6, "OTP must be 6 digits")
        .refine(
            (val) => /^\d{6}$/.test(val) && val !== "123456",
            (val) => ({
                message: val === "123456" ? "Invalid OTP" : "OTP must contain only digits",
            }),
        ),
});

export const forgetPasswordSchema = z.object({
    email: z
        .string()
        .min(1, "Email is required")
        .email("Invalid email format"),
});


export const resendSchema = z.object({
    email: z
        .string()
        .min(1, "Email is required")
        .email("Invalid email format"),
});


export const updateProfile = z.object({
    name: z
        .string()
        .min(1, "Name is required")
        .min(3, "Name must be at least 3 characters")
        .regex(/^[A-Za-z ]+$/, "Only letters and spaces allowed")
        .max(25, "Name must be within 25 characters"),

    username: z
        .string()
        .min(1, "Username is required")
        .min(3, "Username must be at least 3 characters")
        .regex(/^[A-Za-z0-9]+$/, "Only letters and numbers allowed")
        .max(25, "Username must be within 25 characters"),
    email: z
        .string()
        .min(1, "Email is required")
        .email("Invalid email format")
        .max(35, "Email must be within 35 characters"),

    phone: z
        .string()
        .min(1, "Phone number is required")
        .length(10, "Phone number must be 10 digits"),
})

export const changePasswordSchema = z.object({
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

export const ticketSchema = z.object({
    title: z
        .string()
        .min(1, "Title is required")
        .min(5, "Title must be at least 5 characters")
        .max(100, "Title must be within 100 characters"),
    reason: z
        .string()
        .min(1, "Reason is required")
        .min(10, "Reason must be at least 10 characters")
        .max(1000, "Reason must be within 1000 characters"),
});


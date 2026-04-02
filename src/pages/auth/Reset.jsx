import { GalleryVerticalEnd } from "lucide-react"
import sourceCode from "@/config"
import { Slide } from "@/components/animate-ui/primitives/effects/slide"
import { TypingText } from "@/components/animate-ui/primitives/texts/typing"
import { SignupForm } from "@/components/signup-form"
import { useState } from "react"
import { toast } from "sonner"
import { ResetForm } from "@/components/reset-from"

export default function Reset() {
    //register Data
    const [otp, setOtp] = useState()


    //reset password
    const handleReset = (e) => {
        e.preventDefault();
        const data = new FormData(e.target); // gets all input data
        const otp = data.get("otp")?.trim();
        const password = data.get("password");
        const cnfPassword = data.get("cnfPassword");
        console.log(otp, password, cnfPassword,);

        try {
            if (otp == '') {
                toast.error("please enter valid email")
            } else if (password == '') {
                toast.error("please enter valid password")
            }
            else if (cnfPassword == '') {
                toast.error("please enter valid password")
            } else {
                toast.success("Password Reset Successfully")

                // ✅ Reset form fields
                e.target.reset();
                setOtp("")
            }
        } catch (error) {
            console.log(error, 'error');

        }
    };


    return (

        <div className="flex flex-col gap-4 p-6 md:p-10 relative bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-lg">

            <div className="flex justify-center gap-2 mb-10">
                <a href="#" className="flex items-center justify-center gap-2 font-medium w-[100%]">
                    <div className="bg-primary text-primary-foreground flex size-6 items-center justify-center rounded-md">
                        <GalleryVerticalEnd className="size-4" />
                    </div>
                    <TypingText text={sourceCode?.projectName} />

                </a>
            </div>
            <div className="flex flex-1 items-center justify-center">
                <div className="w-full max-w-[20rem]">
                    <Slide direction="up">
                        <ResetForm handleReset={handleReset} otp={otp} setOtp={setOtp} />
                    </Slide>

                </div>
            </div>
        </div>
    )
}

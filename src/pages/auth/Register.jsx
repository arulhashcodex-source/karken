import { GalleryVerticalEnd } from "lucide-react"
import sourceCode from "@/config"
import { Slide } from "@/components/animate-ui/primitives/effects/slide"
import { TypingText } from "@/components/animate-ui/primitives/texts/typing"
import { SignupForm } from "@/components/signup-form"
import { useState } from "react"
import { toast } from "sonner"
import { ThemeToggle } from "@/theme/theme-toggle";

export default function RegisterPage() {
    //register Data
    const [data, setData] = useState()


    //register with email
    const handleRegister = (e) => {
        e.preventDefault();
        const data = new FormData(e.target);
        const email = data.get("email");
        const name = data.get("name");
        const password = data.get("password");
        const cnfPassword = data.get("cnfPassword");
        console.log("Email:", email, password, cnfPassword, name);

        try {
            if (email == '') {
                toast.error("please enter valid email")
            } else if (password == '') {
                toast.error("please enter valid password")
            } else {
                toast.success("Register Successfully")

                // ✅ Reset form fields
                e.target.reset();
            }
        } catch (error) {
            console.log(error, 'error');

        }
        // navigate("/otp");
    };


    //register with Google
    const handleGoogleRegister = (e) => {
        alert("working")
    }
    return (

        <div className="flex flex-col  auth-media gap-4 p-6 md:p-10 relative bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-lg">

            <div className="flex justify-center gap-2 mb-10">
                <a href="#" className="flex items-center justify-center gap-2 font-medium w-[100%]">
                    <div className="bg-primary text-primary-foreground flex size-6 items-center justify-center rounded-md">
                        <GalleryVerticalEnd className="size-4" />
                    </div>
                    <TypingText text={sourceCode?.projectName} />
                    {/* <RotatingTextContainer text={[sourceCode?.projectName, 'Next Gen Trading Platform']}  >
                        <RotatingText transition={{ duration: 0.9, ease: 'easeInOut' }} />
                    </RotatingTextContainer> */}
                </a>

            </div>
            <div className="flex flex-1 items-center justify-center">
                <div className="w-full max-w-[20rem]">
                    <Slide direction="up">
                        <SignupForm handleRegister={handleRegister} />
                    </Slide>

                </div>
            </div>
        </div>
    )
}

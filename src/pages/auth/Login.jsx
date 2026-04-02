import { GalleryVerticalEnd } from "lucide-react"

import { LoginForm } from "@/components/login-form"
import { StarsBackground } from "@/components/animate-ui/components/backgrounds/stars"
import sourceCode from "@/config"
import { Slide } from "@/components/animate-ui/primitives/effects/slide"
import { TypingText } from "@/components/animate-ui/primitives/texts/typing"
import { RotatingTextContainer, RotatingText } from "@/components/animate-ui/primitives/texts/rotating"
import { useState } from "react"
import { toast } from "sonner"
import { useNavigate } from "react-router-dom"

export default function LoginPage() {
    //login Data
    const [data, setData] = useState()

    const navigate = useNavigate();
    //login with email
    const handleLogin = (e) => {
        e.preventDefault();
        const data = new FormData(e.target); // gets all input data
        const email = data.get("email");
        const password = data.get("password");
        console.log("Email:", email, "Password:", password);

        try {
            if (email == '') {
                toast.error("please enter valid email")
            } else if (password == '') {
                toast.error("please enter valid password")
            } else {
                toast.success("Login Successfully")

                // ✅ Reset form fields
                e.target.reset();
                navigate("/")
            }
        } catch (error) {
            console.log(error, 'error');

        }
    };


    //Login with Google
    const handleGoogleLogin = (e) => {
        alert("working")
    }
    return (

        <div className="flex flex-col gap-4  p-6 md:p-10 relative bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-lg">
            {/* <div className='absolute right-2 top-7 -translate-y-1/2  '>
                <div className=" bg-[var(--ring)] flex justify-center items-center rounded-2xl">
                    <ThemeToggle />
                </div>
            </div> */}
            <div className="flex justify-center gap-2 mb-10">
                <a href="#" className="flex items-center justify-center gap-2 font-medium w-[100%]">
                    <div className="bg-primary text-primary-foreground flex size-6 items-center justify-center rounded-md">
                        <GalleryVerticalEnd className="size-4" />
                    </div>
                    <TypingText text={sourceCode?.projectName} />

                </a>
            </div>
            <div className="flex flex-1 items-center justify-center">
                <div className="w-full max-w-xs">
                    <Slide direction="up">
                        <LoginForm handleLogin={handleLogin} handleGoogleLogin={handleGoogleLogin} />
                    </Slide>

                </div>
            </div>
        </div>
    )
}

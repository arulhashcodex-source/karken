import { GalleryVerticalEnd } from "lucide-react"

import { ResendForm } from "@/components/resend-form"
import { TypingText } from "@/components/animate-ui/primitives/texts/typing"
import sourceCode from "@/config"
import { toast } from "sonner";
import { ForgetForm } from "@/components/forget-form";


export default function Resend() {
    //register with email
    const handleForget = (e) => {
        e.preventDefault();
        const data = new FormData(e.target); // gets all input data
        const email = data.get("email");
        console.log("Email:", email);
        try {
            if (email == '') {
                toast.error("please enter valid email")
            } else {
                toast.success("Otp Sent Successfully")
                // ✅ Reset form fields
                e.target.reset();
            }
        } catch (error) {
            console.log(error, 'error');
        }
        // navigate("/otp");
    };
    return (
        <div className="flex flex-col gap-4 p-6 md:p-10 relative bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-lg">
            <div className="flex  flex-col gap-6">
                <a href="#" className="flex items-center gap-2 self-center font-medium">
                    <div className="bg-primary text-primary-foreground flex size-6 items-center justify-center rounded-md">
                        <GalleryVerticalEnd className="size-4" />
                    </div>
                    <TypingText text={sourceCode?.projectName} />
                </a>
                <ForgetForm handleForget={handleForget} />
            </div>
        </div>
    )
}

import { GalleryVerticalEnd } from "lucide-react"

import { OTPForm } from "@/components/otp-form"
import { TypingText } from "@/components/animate-ui/primitives/texts/typing"
import sourceCode from "@/config"


export default function OTPPage() {
    return (
        <div className="relative flex  flex-col items-center justify-center gap-6 p-6 md:p-10">
            <div className="flex w-full max-w-xs flex-col gap-6">
                <a href="#" className="flex items-center gap-2 self-center font-medium">
                    <div className="bg-primary text-primary-foreground flex size-6 items-center justify-center rounded-md">
                        <GalleryVerticalEnd className="size-4" />
                    </div>
                    <TypingText text={sourceCode?.projectName} />
                </a>
                <OTPForm />
            </div>
        </div>
    )
}

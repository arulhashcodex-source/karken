import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown } from "lucide-react";

const NavDropdown = ({ label, items, onSelect }) => {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button
                    className="flex items-center gap-1 px-2 py-1 text-sm font-medium
                     text-muted-foreground hover:text-primary "
                >
                    {label}
                    <ChevronDown className="h-4 w-4" />
                </button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="start">
                {items.map((item) => (
                    <DropdownMenuItem
                        key={item.value}
                        onClick={() => onSelect?.(item.value)}
                    >
                        {item.label}
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
};

export default NavDropdown;

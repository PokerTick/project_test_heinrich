import { useState } from "react";
import logo from '../../assets/PT.Kreasi_online_indonesia_logo.png';

function Header(){
    const content = ["Work", "About", "Services", "Ideas", "Careers", "Contact"];
    const [active, setActive] = useState("Ideas");

    return(
        <header className="bg-orange-500 w-full h-[10vh] justify-between align-middle items-center flex px-20">
            <img src={logo} className="object-contain w-auto h-full"/>
            <nav>
                <ul className="flex items-center gap-6">
                {content.map((item) => (
                    <li key={item} className="text-white">
                    <button
                        type="button"
                        onClick={() => setActive(item)}
                        className={`pb-1 cursor-pointer transition-all ${
                        active === item
                            ? "border-b-2 border-white font-semibold"
                            : "opacity-80 hover:opacity-100"
                        }`}
                    >
                        {item}
                    </button>
                    </li>
                ))}
                </ul>
            </nav>
        </header>
    )
}

export default Header;
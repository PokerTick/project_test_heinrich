import { useEffect, useRef, useState } from "react";
import logo from "../../assets/PT.Kreasi_online_indonesia_logo.png";

function Header() {
  const content = ["Work", "About", "Services", "Ideas", "Careers", "Contact"];
  const [active, setActive] = useState("Ideas");
  const [visible, setVisible] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY;
      setIsScrolled(currentY > 10);

      if (currentY <= 80) {
        setVisible(true);
      } else if (currentY > lastScrollY.current) {
        setVisible(false);
      } else {
        setVisible(true);
      }

      lastScrollY.current = currentY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 z-50 w-full h-[10vh] px-20 flex justify-between items-center transition-all duration-300 ${
        visible ? "translate-y-0" : "-translate-y-full"
      } ${
        isScrolled
          ? "bg-orange-500/85 backdrop-blur-sm shadow-md"
          : "bg-orange-500"
      }`}
    >
      <img src={logo} alt="Logo" className="object-contain w-auto h-full py-2" />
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
  );
}

export default Header;

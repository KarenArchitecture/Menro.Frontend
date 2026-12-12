import { FaPowerOff } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { useGlobalUI } from "../../components/common/GlobalUI";
import { checkOtherTabsOpen } from "../../utils/tabPresence";

export default function MusicPlayerHeader() {
  useEffect(() => {
    document.title = "Music Player";
  }, []);
  const navigate = useNavigate();
  const { confirmModal } = useGlobalUI();

  const handleGoAdmin = async () => {
    const ok = await confirmModal({
      title: "خروج از موزیک پلیر",
      message: "آیا از خروج مطمئن هستید؟",
      confirmText: "خروج",
      cancelText: "انصراف",
    });

    if (!ok) return;

    const othersOpen = await checkOtherTabsOpen();

    if (othersOpen) {
      window.close();
    } else {
      navigate("/admin");
    }
  };

  return (
    <header
      style={{
        display: "flex",
        justifyContent: "flex-end",
        alignItems: "center",
        padding: "12px 16px",
        direction: "rtl",
      }}
    >
      <button type="button" onClick={handleGoAdmin} className="mp-header__power-btn" aria-label="خروج از موزیک پلیر">
        <FaPowerOff size={35} />
      </button>
    </header>
  );
}

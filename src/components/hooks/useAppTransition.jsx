import { useSidebar } from "@/components/ui/sidebar"
import { useState } from "react"
import { useNavigate } from "react-router"

const SIDEBAR_DURATION = 900
const MAIN_DURATION = 300

export default function useAppTransition() {
  const navigate = useNavigate()
  const { setOpen } = useSidebar()

  const [isMainVisible, setIsMainVisible] = useState(true)

  const navigateWithTransition = (to) => {
    setOpen(false)

    setTimeout(() => {
      setIsMainVisible(false)
    }, 200)

    setTimeout(() => {
      navigate(to)

      setIsMainVisible(true)

      setTimeout(() => {
        setOpen(true)
      }, 100)

    }, SIDEBAR_DURATION)
  }

  return {
    navigateWithTransition,
    isMainVisible
  }
}
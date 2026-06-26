import * as React from "react"
import { cn } from "../../lib/utils"

interface ToggleProps {
  checked?: boolean
  onChange?: (val: boolean) => void
}

export default function Toggle({ checked = false, onChange }: ToggleProps) {

  const [enabled, setEnabled] = React.useState(checked)

  const toggle = () => {
    const val = !enabled
    setEnabled(val)
    onChange?.(val)
  }

  return (
    <button
      onClick={toggle}
      className={cn(
        "relative inline-flex h-6 w-11 items-center rounded-full transition",
        enabled ? "bg-primary" : "bg-muted"
      )}
    >

      <span
        className={cn(
          "inline-block h-4 w-4 transform rounded-full bg-white transition",
          enabled ? "translate-x-6" : "translate-x-1"
        )}
      />

    </button>
  )
}
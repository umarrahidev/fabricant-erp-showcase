import * as React from "react"
import { Check, ChevronDown, Loader2, Search } from "lucide-react"
import { cn } from "../../lib/utils"

interface Option {
  label: string
  value: string
}

interface AsyncSelectProps {
  value?: string
  placeholder?: string
  loadOptions: (query: string) => Promise<Option[]>
  onChange?: (value: string) => void
}

export default function AsyncSelect({
  value,
  placeholder = "Select...",
  loadOptions,
  onChange
}: AsyncSelectProps) {

  const [open, setOpen] = React.useState(false)
  const [search, setSearch] = React.useState("")
  const [options, setOptions] = React.useState<Option[]>([])
  const [loading, setLoading] = React.useState(false)

  const ref = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [])

  React.useEffect(() => {
    setLoading(true)

    const delay = setTimeout(async () => {
      const data = await  loadOptions(search)
      setOptions(data)
      setLoading(false)
    }, 300)

    return () => clearTimeout(delay)

  }, [search])

  const selected = options.find(o => o.value === value)

  return (
    <div ref={ref} className="relative w-full">

      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between border border-border rounded-md px-3 py-2 bg-background"
      >
        <span className={cn(!selected && "text-muted-foreground")}>
          {selected?.label || placeholder}
        </span>

        <ChevronDown className="h-4 w-4" />
      </button>

      {open && (
        <div className="absolute z-50 mt-2 w-full border border-border rounded-md bg-background shadow-md">

          <div className="flex items-center border-b border-border px-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input
              className="w-full p-2 text-sm outline-none"
              placeholder="Search..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <ul className="max-h-60 overflow-auto">

            {loading && (
              <li className="flex items-center justify-center py-3">
                <Loader2 className="h-4 w-4 animate-spin" />
              </li>
            )}

            {!loading && options.map(option => {

              const active = option.value === value

              return (
                <li
                  key={option.value}
                  onClick={() => {
                    onChange?.(option.value)
                    setOpen(false)
                  }}
                  className={cn(
                    "px-3 py-2 text-sm cursor-pointer hover:bg-muted flex justify-between",
                    active && "text-primary bg-primary/10"
                  )}
                >
                  {option.label}

                  {active && <Check className="h-4 w-4" />}
                </li>
              )
            })}
          </ul>

        </div>
      )}
    </div>
  )
}
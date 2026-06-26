import * as React from "react"

interface TooltipProps {
  text: string
  children: React.ReactNode
}

export default function Tooltip({ text, children }: TooltipProps) {

  const [visible, setVisible] = React.useState(false)

  return (
    <div
      className="relative inline-block"
      onMouseEnter={()=>setVisible(true)}
      onMouseLeave={()=>setVisible(false)}
    >

      {children}

      {visible && (
        // <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-slate-800 text-white text-xs px-2 py-1 shadow-md">
        //   {text}
        // </div>
        <div className="z-50 overflow-hidden absolute bottom-full mb-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-slate-800 text-white text-xs px-2 py-1 shadow-md">
          {text}
        </div>
      )}

    </div>
  )
}
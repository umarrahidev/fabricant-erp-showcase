import * as React from "react"
import { cn } from "../../lib/utils"

interface TabsContextType {
  value: string
  setValue: (val: string)=>void
}

const TabsContext = React.createContext<TabsContextType | null>(null)

export function Tabs({
  defaultValue,
  children
}:{
  defaultValue:string
  children:React.ReactNode
}){

  const [value,setValue]=React.useState(defaultValue)

  return(
    <TabsContext.Provider value={{value,setValue}}>
      {children}
    </TabsContext.Provider>
  )
}

export function TabsList({children}:{children:React.ReactNode}){
  return(
    <div className="flex border-b border-border">
      {children}
    </div>
  )
}

export function TabsTrigger({value,children}:{value:string,children:React.ReactNode}){

  const ctx = React.useContext(TabsContext)!

  const active = ctx.value===value

  return(
    <button
      onClick={()=>ctx.setValue(value)}
      className={cn(
        "px-4 py-2 text-sm",
        active
        ? "border-b-2 border-primary text-primary"
        : "text-muted-foreground"
      )}
    >
      {children}
    </button>
  )
}

export function TabsContent({value,children}:{value:string,children:React.ReactNode}){

  const ctx = React.useContext(TabsContext)!

  if(ctx.value!==value) return null

  return(
    <div className="pt-4">
      {children}
    </div>
  )
}
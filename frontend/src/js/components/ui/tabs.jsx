import React, { useState } from "react"
import { cn } from "@/lib/utils"

const TabsContext = React.createContext({
  value: null,
  onValueChange: () => { }
})

const TabsList = ({ children, className }) => {
  return (
    <div className={cn(
      "inline-flex h-10 items-center justify-center rounded-md bg-gray-100 p-1 text-gray-500",
      className
    )}>
      {children}
    </div>
  )
}

const TabsTrigger = ({ value, children, className }) => {
  const { value: activeValue, onValueChange } = React.useContext(TabsContext)

  const isActive = activeValue === value

  return (
    <button
      onClick={() => onValueChange?.(value)}
      data-state={isActive ? "active" : "inactive"}
      className={cn(
        "inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium transition-all",
        isActive
          ? "bg-white text-gray-900 shadow-sm"
          : "text-gray-500 hover:text-gray-700",
        className
      )}
    >
      {children}
    </button>
  )
}

const TabsContent = ({ value, children, className }) => {
  const { value: activeValue } = React.useContext(TabsContext)

  if (activeValue !== value) {
    return null
  }

  return (
    <div className={cn(className)} data-state="active">
      {children}
    </div>
  )
}

// Supports both controlled (value/onValueChange) and uncontrolled (defaultValue) usage
const Tabs = ({ value, defaultValue, onValueChange, children, className }) => {
  const [internalValue, setInternalValue] = useState(defaultValue || null)

  // Controlled mode: use external value. Uncontrolled: use internal state.
  const activeValue = value !== undefined ? value : internalValue
  const handleChange = (newVal) => {
    if (value === undefined) {
      setInternalValue(newVal)
    }
    onValueChange?.(newVal)
  }

  return (
    <TabsContext.Provider value={{ value: activeValue, onValueChange: handleChange }}>
      <div className={cn("w-full", className)}>
        {children}
      </div>
    </TabsContext.Provider>
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent }


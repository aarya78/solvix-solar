import { cmsValue } from '@/lib/cms'
'use client'

import { createContext, useContext, useState, type ComponentProps } from 'react'
import { format, isValid, parseISO } from 'date-fns'
import { ChevronDownIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'

export const formControlClassName =
  'h-12 w-full min-w-0 rounded-lg border-[1.5px] border-line bg-white px-3.5 py-3 text-base font-medium text-body shadow-none focus-visible:border-blue focus-visible:ring-blue/20 md:text-base'

const DisabledContext = createContext(false)

// Portaled selects/calendars need explicit disabled state in addition to the
// native fieldset: their popup content lives outside the form's DOM subtree.
export function FormFields({
  disabled = false,
  children,
  className,
  ...props
}: ComponentProps<'fieldset'>) {
  return (
    <DisabledContext.Provider value={disabled}>
      <fieldset
        disabled={disabled}
        className={cn('m-0 min-w-0 border-0 p-0', className)}
        {...props}
      >
        {children}
      </fieldset>
    </DisabledContext.Provider>
  )
}

type FormSelectProps = {
  id: string
  name?: string
  options: readonly string[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  disabled?: boolean
}

export function FormSelect({
  id,
  name,
  options,
  value,
  defaultValue,
  onValueChange,
  disabled = false,
}: FormSelectProps) {
  const formDisabled = useContext(DisabledContext)
  const [open, setOpen] = useState(false)
  const isDisabled = disabled || formDisabled

  return (
    <Select
      name={name}
      value={value}
      defaultValue={defaultValue ?? options[0]}
      onValueChange={onValueChange}
      disabled={isDisabled}
      open={!isDisabled && open}
      onOpenChange={setOpen}
    >
      <SelectTrigger
        id={id}
        className={cn(
          formControlClassName,
          'max-w-full data-[size=default]:h-12 *:data-[slot=select-value]:block *:data-[slot=select-value]:min-w-0 *:data-[slot=select-value]:flex-1 *:data-[slot=select-value]:truncate *:data-[slot=select-value]:text-left',
        )}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent
        position="popper"
        align="start"
        className="w-[var(--radix-select-trigger-width)] max-w-[calc(100vw-2rem)]"
      >
        {options.map((option) => (
          <SelectItem key={option} value={option} className="py-2.5 text-sm whitespace-normal">
            {cmsValue('site.formOptions', option, option)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export function FormDatePicker({
  id,
  name,
  defaultValue,
}: {
  id: string
  name: string
  defaultValue?: string
}) {
  const [date, setDate] = useState<Date | undefined>(() => {
    const initial = defaultValue ? parseISO(defaultValue) : undefined
    return initial && isValid(initial) ? initial : undefined
  })
  const [open, setOpen] = useState(false)
  const disabled = useContext(DisabledContext)

  return (
    <>
      {/* Format the local calendar date, not UTC, to avoid timezone day shifts. */}
      <Input
        type="hidden"
        name={name}
        value={date ? format(date, 'yyyy-MM-dd') : ''}
        disabled={disabled}
      />
      <Popover open={!disabled && open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            disabled={disabled}
            data-empty={!date}
            className={cn(
              formControlClassName,
              'justify-between text-left font-normal data-[empty=true]:text-muted-foreground',
            )}
          >
            {date ? format(date, 'PPP') : <span>{cmsValue("site.formControls", "text_Pick_a_date", "Pick a date")}</span>}
            <ChevronDownIcon className="size-4 shrink-0 text-sub" aria-hidden="true" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className="w-auto max-w-[calc(100vw-2rem)] p-0"
          align="start"
          aria-label={cmsValue("site.formControls", "aria_label_Choose_preferred_date", "Choose preferred date")}
        >
          <Calendar
            mode="single"
            selected={date}
            defaultMonth={date}
            onSelect={(selected) => {
              setDate(selected)
              setOpen(false)
            }}
            autoFocus
          />
          <div className="flex items-center justify-between border-t px-3 py-2">
            <span className="text-xs text-sub">{cmsValue("site.formControls", "text_Optional_date", "Optional date")}</span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={!date}
              onClick={() => {
                setDate(undefined)
                setOpen(false)
              }}
            >
              {cmsValue("site.formControls", "text_Clear_date", "Clear date")}</Button>
          </div>
        </PopoverContent>
      </Popover>
    </>
  )
}

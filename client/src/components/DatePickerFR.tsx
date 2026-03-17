/**
 * DatePickerFR — Sélecteur de date avec locale française (jj/mm/aaaa)
 *
 * Usage :
 *   <DatePickerFR value={dateStr} onChange={setDateStr} />
 *   // value et onChange utilisent le format ISO "YYYY-MM-DD" (compatible avec les inputs type="date")
 *   // L'affichage est en français : "12 mars 2025"
 *
 * Props :
 *   value      : string  — date au format ISO "YYYY-MM-DD" (ou vide)
 *   onChange   : (val: string) => void  — appelé avec "YYYY-MM-DD" ou "" si effacé
 *   placeholder: string  — texte affiché quand vide (défaut: "Sélectionner une date")
 *   disabled   : boolean — désactive le picker
 *   className  : string  — classes supplémentaires pour le bouton déclencheur
 *   fromYear   : number  — année min (défaut: 2000)
 *   toYear     : number  — année max (défaut: 2030)
 */
import { useState, useEffect } from "react";
import { format, parse, isValid } from "date-fns";
import { fr } from "date-fns/locale";
import { CalendarIcon, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface DatePickerFRProps {
  value?: string;
  onChange: (val: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  fromYear?: number;
  toYear?: number;
  clearable?: boolean;
}

export function DatePickerFR({
  value,
  onChange,
  placeholder = "Sélectionner une date",
  disabled = false,
  className,
  fromYear = 2000,
  toYear = 2030,
  clearable = true,
}: DatePickerFRProps) {
  const [open, setOpen] = useState(false);

  // Convertir la valeur ISO en objet Date
  const selectedDate = value
    ? (() => {
        const d = parse(value, "yyyy-MM-dd", new Date());
        return isValid(d) ? d : undefined;
      })()
    : undefined;

  const handleSelect = (date: Date | undefined) => {
    if (date) {
      onChange(format(date, "yyyy-MM-dd"));
    } else {
      onChange("");
    }
    setOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange("");
  };

  const displayValue = selectedDate
    ? format(selectedDate, "d MMMM yyyy", { locale: fr })
    : null;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          disabled={disabled}
          className={cn(
            "w-full justify-start text-left font-normal h-9 px-3 text-sm",
            !displayValue && "text-muted-foreground",
            className
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4 flex-shrink-0 opacity-50" />
          <span className="flex-1 truncate">
            {displayValue ?? placeholder}
          </span>
          {clearable && displayValue && (
            <X
              className="ml-1 h-3.5 w-3.5 opacity-50 hover:opacity-100 flex-shrink-0"
              onClick={handleClear}
            />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={selectedDate}
          onSelect={handleSelect}
          locale={fr}
          captionLayout="dropdown"
          fromYear={fromYear}
          toYear={toYear}
          defaultMonth={selectedDate}
          initialFocus
        />
      </PopoverContent>
    </Popover>
  );
}

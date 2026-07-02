"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "@/providers/theme-provider";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const OPTIONS = [
  { value: "light" as const, label: "라이트", icon: Sun },
  { value: "dark" as const, label: "다크", icon: Moon },
  { value: "system" as const, label: "시스템", icon: Monitor },
];

export function ThemeSettingCard() {
  const { theme, setTheme } = useTheme();

  return (
    <Card className="max-w-sm p-5">
      <p className="mb-3 text-sm font-medium">화면 테마</p>
      <div className="flex gap-2">
        {OPTIONS.map(({ value, label, icon: Icon }) => (
          <Button
            key={value}
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setTheme(value)}
            className={cn(theme === value && "border-primary bg-primary/10 text-primary")}
          >
            <Icon className="h-3.5 w-3.5" /> {label}
          </Button>
        ))}
      </div>
    </Card>
  );
}

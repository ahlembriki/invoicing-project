import React from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Building, Home, Package, ShoppingCart } from "lucide-react";

import { useTranslation } from 'react-i18next';


export const DashboardSwitcher = ({
  onChange,
}: {
  onChange: (value: string) => void;
}) => {
  const [active, setActive] = React.useState("main");

  const handleSwitch = (value: string) => {
    setActive(value);
    onChange(value);
  }
  ;
  const { t: tInvoicing } = useTranslation('invoicing');

const dashboards = [ 
  {
    value: "selling",
    label: (
      <span className="flex items-center gap-2">
        <Package className="h-6 w-6" />
        {tInvoicing("dashboard.submenu.selling")}
      </span>
    )
  },

  { value: "main",
    label: (
    <span className="flex items-center gap-2">
      <Home className="h-6 w-6" />
    </span>
  )},
  { value: "buying",
    label: (
      <span className="flex items-center gap-2">
        <ShoppingCart className="h-6 w-6" />
        {tInvoicing("dashboard.submenu.buying")}
      </span>
    )
   },
];

  return (
<div className="flex w-fit gap-2 mx-auto bg-muted p-1 rounded-3xl border shadow bg-white dark:bg-slate-950">
    {dashboards.map((item) => (
        <Button
          key={item.value}
          variant={active === item.value ? "default" : "ghost"}
          size="lg"
          className={cn(
            "rounded-3xl px-10 text-sm py-5",
            active === item.value && "shadow-sm"
          )}
          onClick={() => handleSwitch(item.value)}
        >
          {item.label}
        </Button>
      ))}
    </div>
  );
};

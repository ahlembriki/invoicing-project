import React from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Building, Home, Package, ShoppingCart } from "lucide-react";

import { useTranslation } from 'react-i18next';


export const FirmTypeSwitcher = ({
  onChange,
}: {
  onChange: (value: string) => void;
}) => {
  const [active, setActive] = React.useState("client");

  const handleSwitch = (value: string) => {
    setActive(value);
    onChange(value);
  }
  ;
  const { t: tContacts } = useTranslation('contacts');

const dashboards = [ 
  {
    value: "client",
    label: (
      <span className="flex items-center gap-2">
        {tContacts("firm.client")}
      </span>
    )
  },
  { value: "supplier",
    label: (
      <span className="flex items-center gap-2">
        {tContacts("firm.supplier")}
      </span>
    )
   },
];

  return (
<div className="flex w-fit h-fit my-auto  mx-5 bg-muted  rounded-lg border shadow bg-white dark:bg-slate-950">
    {dashboards.map((item) => (
        <Button
          key={item.value}
          variant={active === item.value ? "default" : "ghost"}
          size="default"
          className={cn(
            "rounded-lg px-4 text-sm ",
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

import { api } from "@/api";
import { useQuery } from "@tanstack/react-query";
import React from "react";
import { getPermissionColumns } from "../../permission/data-table/columns";
import { useTranslation } from "react-i18next";
import { Permission } from "@/types/permission";
import { DataTable } from "@/components/administrative-tools/UserManagement/permission/data-table/data-table";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface UserPermissionProps {
  className?: string;
  roleId:number
}

export default function UserPermission({ className,roleId }: UserPermissionProps) {
 
    const { t: tSettings } = useTranslation('settings');
    const { t: tPermission } = useTranslation('permissions');
  const {
    data: permissionsResponse,
    isPending: isPermissionsPending,
    refetch: refetchPermissions,
  } = useQuery({
    queryKey: [
      'permissions',
    ],
    queryFn: async() =>{
      const role = await api.role.findById(roleId)
      return role.permissionsEntries
      ?.map((entry) => entry.permission)
      .filter((p): p is Permission => p !== undefined)
        },
     
      enabled:!!roleId
  });

  const permissions = React.useMemo(() => {
    if (!permissionsResponse) return [];
    return permissionsResponse;
  }, [permissionsResponse]);


  const isPending = isPermissionsPending;
  return (

    <Card className="w-full h-[316px] rounded-2xl shadow  p-4">
    <CardHeader className="pb-2 mx-auto w-fit text-center">
      <CardTitle className="font-semibold">{tSettings('profile.permissions.title')}</CardTitle>
      <CardDescription className="text-sm text-muted-foreground">
      {tSettings('profile.permissions.description')}
      </CardDescription>
    </CardHeader>
  
    <CardContent className="p-0 h-[calc(100%-80px)]"> 
      <div className="h-full overflow-y-auto no-scrollbar">
        <DataTable
          className={cn(className, "h-full")}
          containerClassName="h-full "
          columns={getPermissionColumns(tSettings, tPermission,true)}
          data={permissions}
          isPending={isPending}
          forUser={true}
        />
      </div>
    </CardContent>
  </Card>
  

       

  );
}

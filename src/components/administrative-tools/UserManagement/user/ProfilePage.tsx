'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useCurrentUser } from '@/hooks/content/useCurrentUser';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useForm } from 'react-hook-form';
import { useMemo, useState } from 'react';
import { ProfileEditForm } from './forms/ProfileEditForm';
import { ProfileGeneralInformation } from './forms/ProfileGeneralInformation';
import { LoggerMain } from '../../Logger/LoggerMain';
import { LastActivities } from './forms/LastActivities';
import PermissionMain from '../permission/PermissionMain';
import UserPermission from './forms/UserPermission';
import { api } from '@/api';
import { KPICard } from '@/components/dashboard/ui/kpi-card';
import { DonutChart } from '@/components/dashboard/ui/donut-chart';
import { Spinner } from '@/components/common/Spinner';
import { RadialBarChart } from 'recharts';
import { RadicalChart } from '@/components/dashboard/ui/radical-hart';
import { HorizontalBarChart } from '@/components/dashboard/ui/horizantal-bar-chart';
import { useRouter } from 'next/router';
import { useTranslation } from 'react-i18next';
import { useBreadcrumb } from '@/components/layout/BreadcrumbContext';
import React from 'react';

interface ProfilePageProps {
  className?: string;
  userId?:number
}

export const ProfilePage = ({ className ,userId}: ProfilePageProps) => {



    const router = useRouter();
    const { t: tCommon } = useTranslation('common');
      const { t: tSettings } = useTranslation('settings');
    
  
    //set page title in the breadcrumb
    const { setRoutes } = useBreadcrumb();
    React.useEffect(() => {
      setRoutes([
        { title: tCommon('menu.settings') , href: '/settings' },
        { title: tCommon('submenu.account') },
        { title: tCommon('settings.account.my_profile') }
      ]);
    }, [router.locale]);
  
    
  const {
    currentUser,
    profilePicture,
    userStats,
    refetchCurrentUser,
    refetchProfilePicture,
    refetchUserStats,
    isFetchCurrentUserPending,
    isFetchProfilePicturePending,
    isFetchUserStatsPending
  } = useCurrentUser(userId);

  // Déplacer tous les hooks avant les retours conditionnels
  const totalPercentage = useMemo(() => {
    return userStats.totalSystemActions 
      ? ((userStats.totalActions || 0) / userStats.totalSystemActions) * 100
      : 0;
  }, [userStats.totalSystemActions, userStats.totalActions]);

  const peakHoursData = useMemo(() => {
    if (!userStats.peakHours) return null;
    
    const labels = userStats.peakHours.map(item => item.hour+'h');
    const data = userStats.peakHours.map(item => Number(item.count));
    
    return {
      labels,
      datasets: [{
        data,
        backgroundColor: 'rgb(96 165 250)',
        borderWidth: 1,
      }],
    };
  }, [userStats.peakHours]);

  if (isFetchCurrentUserPending || isFetchProfilePicturePending) {
    return (
      <div className="flex items-center my-auto h-full justify-center gap-2 font-bold ">
        <Spinner />
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="text-center py-10 text-gray-500">
          {tSettings('profile.no_user_connected')}
      </div>
    );
  }
  return (
    <div className={cn(className, "w-full p-4 md:p-6 space-y-6 overflow-auto no-scrollbar")}>
  {/* Grille principale */}
  <div className="grid grid-cols-1 2xl:grid-cols-10 gap-6 items-start">
    {/* Colonne gauche */}
    <div className="2xl:col-span-4 flex flex-col gap-6">
      <ProfileGeneralInformation
        edit={!userId}
        className="w-full rounded-2xl shadow p-4"
        currentUser={currentUser}
        profilePicture={profilePicture}
        isFetchCurrentUserPending={isFetchCurrentUserPending}
        isFetchProfilePicturePending={isFetchProfilePicturePending}
        refetchCurrentUser={refetchCurrentUser}
        refetchProfilePicture={refetchProfilePicture}
        relatedElements={{
          invoices: userStats.relatedInvoices,
          quotations: userStats.relatedQuotations,
          payments: userStats.relatedPayments,
        }}
        
      />

      {currentUser.roleId && (
        <UserPermission roleId={currentUser.roleId} />
      )}
    </div>

    {/* Colonne droite */}
    <div className="2xl:col-span-6 flex flex-col gap-6">
      <LastActivities
        userId={currentUser.id}
        className="w-full rounded-2xl shadow p-4"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 my-auto">
        <KPICard title={tSettings('profile.kpi.total_actions')} value={userStats.totalActions} isLoading={isFetchUserStatsPending} format="number" />
        <KPICard title={tSettings('profile.kpi.monthly_actions')} value={userStats.monthlyActions} isLoading={isFetchUserStatsPending} format="number" />
        <KPICard title={tSettings('profile.kpi.weekly_actions')} value={userStats.weeklyActions} isLoading={isFetchUserStatsPending} format="number" />
      </div>
    </div>
  </div>

  {/* Zone graphique */}
  <div className="grid grid-cols-1 2xl:grid-cols-10 gap-6 items-start">
    <DonutChart 
      className="w-full 2xl:col-span-6 rounded-2xl shadow h-full"
      actionData={[
        { name: tSettings('profile.charts.firm_actions'), value: userStats.firmActions || 0 ,fill:'#0088FE'},
        { name: tSettings('profile.charts.interlocutor_actions'), value: userStats.interlocutorActions || 0 ,fill:'#00C49F'},
        { name: tSettings('profile.charts.selling_actions'), value: userStats.sellingActions || 0 ,fill:'#FFBB28'},
        { name: tSettings('profile.charts.buying_actions'), value: userStats.buyingActions || 0 ,fill:'#FF8042'},
        { name: tSettings('profile.charts.system_actions'), value: userStats.systemActions || 0 ,fill:'#AF19FF'},
        { name: tSettings('profile.charts.adminstrative_actions'), value: userStats.adminstrativeActions || 0 ,fill:'#FF1919'}
      ]}
    />
    <div className="2xl:col-span-4 flex flex-col gap-4">
      <RadicalChart
        className="w-full rounded-2xl shadow"
        chartData={[
          {
            name: tSettings('profile.charts.your_actions'),
            value: Math.round(totalPercentage),
            fill: '#00C49F'
          }
        ]}
      />

      {peakHoursData && (
        <Card className="w-full rounded-2xl shadow p-4">
          <CardHeader className="text-center">
          <CardTitle>{tSettings('profile.charts.peak_hours.title')}</CardTitle>
            <CardDescription className="text-sm text-muted-foreground">
            <CardDescription>{tSettings('profile.charts.peak_hours.description')}</CardDescription>
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center h-full w-full overflow-x-auto">
            <HorizontalBarChart data={peakHoursData} />
          </CardContent>
        </Card>
      )}
    </div>
  </div>
</div>
  );
};

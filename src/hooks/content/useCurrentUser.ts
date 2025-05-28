import React from 'react';
import { api } from '@/api';
import { useQuery } from '@tanstack/react-query';
import { UserStats } from '@/types/stats';

export const useCurrentUser = (userId?:number,enabled: boolean = true) => {

  const {
    isFetching: isFetchCurrentUserPending,
    data: currentUserResp,
    refetch: refetchCurrentUser
  } = useQuery({
    queryKey: ['current-user',userId],
    queryFn: () => userId ? api.user.findById(userId) : api.user.getMyProfile(),
    enabled: typeof localStorage != 'undefined' && enabled
  });

  const currentUser = React.useMemo(() => {
    if (!currentUserResp) return null;
    return currentUserResp;
  }, [currentUserResp]);

  const {
    isFetching: isFetchProfilePicturePending,
    data: profilePictureResp,
    refetch: refetchProfilePicture
  } = useQuery({
    queryKey: ['profile-picture'],
    queryFn: () => {
      return api.upload.fetchBlobById(currentUser?.pictureId);
    },
    enabled: !!currentUser?.pictureId
  });

  const profilePicture = React.useMemo(() => {
    if (!profilePictureResp) return null;
    return new File([profilePictureResp], 'profile-picture');
  }, [profilePictureResp]);

  const { 
    data: statsResp, 
    isFetching:isFetchUserStatsPending,
    refetch:refetchUserStats
  
  } = useQuery<UserStats>({
      queryKey: ['user-stats', currentUser?.id],
      queryFn: () =>
        api.stats.getUserStats(
          currentUser?.id || 1
        ),
        enabled:!!currentUser?.id
    });
  
  const userStats = React.useMemo(() => statsResp || api.stats.userStatsFactory(), [statsResp]);

  return {
    currentUser,
    profilePicture,
    userStats,
    refetchCurrentUser,
    refetchProfilePicture,
    refetchUserStats,
    isFetchCurrentUserPending,
    isFetchProfilePicturePending,
    isFetchUserStatsPending
  };
};

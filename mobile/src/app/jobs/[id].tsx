import { Stack, useLocalSearchParams } from 'expo-router';
import { ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { isJobUnavailable } from '../../api/client';
import { FavoriteButton } from '../../components/FavoriteButton';
import { JobDetails } from '../../components/JobDetails';
import { LoadingView } from '../../components/LoadingView';
import { StatusMessage } from '../../components/StatusMessage';
import { useJob } from '../../hooks/useJob';
import { getErrorMessage } from '../../utils/errorMessage';

const PADDING = 16;

export default function JobDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { bottom } = useSafeAreaInsets();
  const { data: job, error, refetch } = useJob(Number(id));

  // Bu kontrol ilk sırada: ilan kapandıysa bellekteki eski bilgiyi açıkmış gibi göstermeyiz.
  if (isJobUnavailable(error)) return <StatusMessage {...getErrorMessage(error)} />;

  if (job) {
    return (
      <ScrollView contentContainerStyle={{ padding: PADDING, paddingBottom: PADDING + bottom }}>
        <Stack.Screen options={{ headerRight: () => <FavoriteButton job={job} /> }} />
        <JobDetails job={job} />
      </ScrollView>
    );
  }

  if (error) return <StatusMessage {...getErrorMessage(error)} onRetry={() => refetch()} />;
  return <LoadingView label="İlan yükleniyor" />;
}
